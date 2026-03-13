'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Supplier, ActivityLog } from '@/lib/types';
import { supplierSchema, type SupplierSchema } from './schema';

/**
 * Registra um log de atividade no sistema.
 */
async function addActivityLog(log: Omit<ActivityLog, 'id' | 'createdAt'>) {
  const db = await readDb();
  const newLog: ActivityLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    createdAt: new Date().toISOString(),
    ...log
  };
  db.logs = db.logs || [];
  db.logs.push(newLog);
  await writeDb(db);
}

export async function getSuppliers(): Promise<Supplier[]> {
  try {
    const db = await readDb();
    return (db.suppliers || []).sort((a, b) => a.nomeFantasia.localeCompare(b.nomeFantasia));
  } catch (error) {
    return [];
  }
}

export async function upsertSupplier(data: SupplierSchema) {
  const validation = supplierSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const { id, ...supplierData } = validation.data;
  const db = await readDb();
  const now = new Date().toISOString();

  if (id) {
    const index = db.suppliers.findIndex(s => s.id === id);
    if (index === -1) return { success: false, message: "Fornecedor não encontrado." };
    db.suppliers[index] = { ...db.suppliers[index], ...supplierData, updatedAt: now };
  } else {
    const newId = `supp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newSupplier: Supplier = {
      id: newId,
      ...supplierData,
      createdAt: now,
      updatedAt: now
    };
    db.suppliers.push(newSupplier);
    
    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Cadastro de Fornecedor",
      entityType: "supplier",
      entityId: newId,
      details: `Novo fornecedor ${supplierData.nomeFantasia} cadastrado.`
    });
  }

  await writeDb(db);
  revalidatePath('/suppliers');
  return { success: true, message: `Fornecedor ${id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function importSuppliers(suppliers: Omit<Supplier, 'id' | 'createdAt'>[]) {
  try {
    const db = await readDb();
    const now = new Date().toISOString();
    
    const newSuppliers: Supplier[] = suppliers.map(s => ({
      id: `supp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      ...s,
      createdAt: now,
      updatedAt: now
    }));

    db.suppliers = [...(db.suppliers || []), ...newSuppliers];
    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Importação em Massa",
      entityType: "supplier",
      details: `${newSuppliers.length} fornecedores importados via planilha.`
    });

    revalidatePath('/suppliers');
    return { success: true, message: `${newSuppliers.length} fornecedores importados com sucesso!` };
  } catch (error) {
    return { success: false, message: "Erro ao processar importação." };
  }
}

export async function deleteSupplier(id: string) {
  try {
    const db = await readDb();
    db.suppliers = db.suppliers.filter(s => s.id !== id);
    await writeDb(db);
    revalidatePath('/suppliers');
    return { success: true, message: "Fornecedor removido." };
  } catch (error) {
    return { success: false, message: "Erro ao excluir." };
  }
}
