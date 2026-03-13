'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { PaymentTerm } from '@/lib/types';
import { paymentTermSchema, type PaymentTermSchema } from './schema';

export async function getPaymentTerms(): Promise<PaymentTerm[]> {
  const db = await readDb();
  return db.paymentTerms || [];
}

export async function upsertPaymentTerm(data: PaymentTermSchema) {
  const validation = paymentTermSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const db = await readDb();
  const term = validation.data;

  if (term.id) {
    const index = db.paymentTerms.findIndex(t => t.id === term.id);
    if (index !== -1) {
      db.paymentTerms[index] = { ...db.paymentTerms[index], ...term } as PaymentTerm;
    }
  } else {
    const newTerm: PaymentTerm = {
      id: `pt-${Date.now()}`,
      name: term.name,
      installments: term.installments,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.paymentTerms.push(newTerm);
  }

  await writeDb(db);
  revalidatePath('/budgets/deadlines');
  return { success: true, message: `Prazo ${term.id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function deletePaymentTerm(id: string) {
  const db = await readDb();
  db.paymentTerms = db.paymentTerms.filter(t => t.id !== id);
  await writeDb(db);
  revalidatePath('/budgets/deadlines');
  return { success: true, message: "Prazo excluído com sucesso." };
}
