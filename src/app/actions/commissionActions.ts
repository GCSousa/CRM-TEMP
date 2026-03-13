'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Commissionable, CommissionGroup } from '@/lib/types';
import { commissionableSchema, commissionGroupSchema, type CommissionableSchema, type CommissionGroupSchema } from './schema';

export async function getCommissionables(): Promise<Commissionable[]> {
  const db = await readDb();
  return db.commissionables || [];
}

export async function upsertCommissionable(data: CommissionableSchema) {
  const validation = commissionableSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const db = await readDb();
  const com = validation.data;

  if (com.id) {
    const index = db.commissionables.findIndex(c => c.id === com.id);
    if (index !== -1) {
      db.commissionables[index] = { ...db.commissionables[index], ...com } as Commissionable;
    }
  } else {
    const newCom: Commissionable = {
      id: `com-${Date.now()}`,
      name: com.name,
      type: com.type,
      userId: com.userId,
      percentage: com.percentage,
      fixedCost: com.fixedCost,
    };
    db.commissionables.push(newCom);
  }

  await writeDb(db);
  revalidatePath('/budgets/commissions');
  return { success: true, message: `Comissionável ${com.id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function deleteCommissionable(id: string) {
  const db = await readDb();
  db.commissionables = db.commissionables.filter(c => c.id !== id);
  // Also remove from any groups
  db.commissionGroups = db.commissionGroups.map(group => ({
    ...group,
    commissionableIds: group.commissionableIds.filter(comId => comId !== id)
  }));
  await writeDb(db);
  revalidatePath('/budgets/commissions');
  return { success: true, message: "Comissionável excluído com sucesso." };
}

export async function getCommissionGroups(): Promise<CommissionGroup[]> {
  const db = await readDb();
  return db.commissionGroups || [];
}

export async function upsertCommissionGroup(data: CommissionGroupSchema) {
  const validation = commissionGroupSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const db = await readDb();
  const group = validation.data;

  if (group.id) {
    const index = db.commissionGroups.findIndex(g => g.id === group.id);
    if (index !== -1) {
      db.commissionGroups[index] = { ...db.commissionGroups[index], ...group } as CommissionGroup;
    }
  } else {
    const newGroup: CommissionGroup = {
      id: `cg-${Date.now()}`,
      name: group.name,
      commissionableIds: group.commissionableIds,
    };
    db.commissionGroups.push(newGroup);
  }

  await writeDb(db);
  revalidatePath('/budgets/commissions');
  return { success: true, message: `Grupo de comissões ${group.id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function deleteCommissionGroup(id: string) {
  const db = await readDb();
  db.commissionGroups = db.commissionGroups.filter(g => g.id !== id);
  await writeDb(db);
  revalidatePath('/budgets/commissions');
  return { success: true, message: "Grupo de comissões excluído com sucesso." };
}
