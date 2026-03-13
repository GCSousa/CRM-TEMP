'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Tax, TaxGroup } from '@/lib/types';
import { taxSchema, taxGroupSchema, type TaxSchema, type TaxGroupSchema } from './schema';

// Individual Tax Actions
export async function getTaxes(): Promise<Tax[]> {
  const db = await readDb();
  return db.taxes || [];
}

export async function upsertTax(data: TaxSchema) {
  const validation = taxSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const db = await readDb();
  const tax = validation.data;

  if (tax.id) {
    const index = db.taxes.findIndex(t => t.id === tax.id);
    if (index !== -1) {
      db.taxes[index] = { ...db.taxes[index], ...tax };
    }
  } else {
    const newTax: Tax = {
      id: `tax-${Date.now()}`,
      name: tax.name,
      percentage: tax.percentage,
    };
    db.taxes.push(newTax);
  }

  await writeDb(db);
  revalidatePath('/budgets/taxes');
  return { success: true, message: `Imposto ${tax.id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function deleteTax(id: string) {
  const db = await readDb();
  db.taxes = db.taxes.filter(t => t.id !== id);
  // Also remove from any groups
  db.taxGroups = db.taxGroups.map(group => ({
    ...group,
    taxIds: group.taxIds.filter(taxId => taxId !== id)
  }));
  await writeDb(db);
  revalidatePath('/budgets/taxes');
  return { success: true, message: "Imposto excluído com sucesso." };
}

// Tax Group Actions
export async function getTaxGroups(): Promise<TaxGroup[]> {
  const db = await readDb();
  return db.taxGroups || [];
}

export async function upsertTaxGroup(data: TaxGroupSchema) {
  const validation = taxGroupSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const db = await readDb();
  const group = validation.data;

  if (group.id) {
    const index = db.taxGroups.findIndex(g => g.id === group.id);
    if (index !== -1) {
      db.taxGroups[index] = { ...db.taxGroups[index], ...group };
    }
  } else {
    const newGroup: TaxGroup = {
      id: `tg-${Date.now()}`,
      name: group.name,
      taxIds: group.taxIds,
    };
    db.taxGroups.push(newGroup);
  }

  await writeDb(db);
  revalidatePath('/budgets/taxes');
  return { success: true, message: `Grupo de impostos ${group.id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function deleteTaxGroup(id: string) {
  const db = await readDb();
  db.taxGroups = db.taxGroups.filter(g => g.id !== id);
  await writeDb(db);
  revalidatePath('/budgets/taxes');
  return { success: true, message: "Grupo de impostos excluído com sucesso." };
}
