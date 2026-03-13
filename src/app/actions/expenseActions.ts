'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Expense, ActivityLog } from '@/lib/types';
import { expenseSchema, type ExpenseSchema } from './schema';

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

export async function getExpenses(): Promise<Expense[]> {
  try {
    const db = await readDb();
    return db.expenses.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Failed to get expenses:", error);
    return [];
  }
}

export async function upsertExpense(data: ExpenseSchema) {
  const validation = expenseSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const { id, ...expenseData } = validation.data;
  const db = await readDb();
  const now = new Date().toISOString();

  if (id) {
    // Update
    const expenseIndex = db.expenses.findIndex(e => e.id === id);
    if (expenseIndex === -1) {
      return { success: false, message: "Despesa não encontrada." };
    }
    db.expenses[expenseIndex] = { ...db.expenses[expenseIndex], ...expenseData, updatedAt: now };

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Edição de Despesa",
      entityType: "system",
      entityId: id,
      details: `Despesa ${expenseData.name} atualizada.`
    });
  } else {
    // Create
    const newId = `exp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newExpense: Expense = {
      id: newId,
      ...expenseData,
      createdAt: now,
      updatedAt: now
    };
    db.expenses.push(newExpense);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Criação de Despesa",
      entityType: "system",
      entityId: newId,
      details: `Nova despesa ${expenseData.name} cadastrada.`
    });
  }

  await writeDb(db);
  revalidatePath('/recipes/expenses');
  return { success: true, message: `Despesa ${id ? 'atualizada' : 'criada'} com sucesso!` };
}

export async function importExpenses(expenses: Omit<Expense, 'id' | 'createdAt'>[]) {
  try {
    const db = await readDb();
    const now = new Date().toISOString();
    
    const newExpenses: Expense[] = expenses.map(e => ({
      id: `exp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      ...e,
      createdAt: now,
      updatedAt: now
    }));

    db.expenses = [...(db.expenses || []), ...newExpenses];
    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Importação em Massa",
      entityType: "system",
      details: `${newExpenses.length} despesas importadas via planilha.`
    });

    revalidatePath('/recipes/expenses');
    return { success: true, message: `${newExpenses.length} despesas importadas com sucesso!` };
  } catch (error) {
    return { success: false, message: "Erro ao processar importação." };
  }
}

export async function deleteExpense(id: string) {
  try {
    const db = await readDb();
    const initialLength = db.expenses.length;
    const expense = db.expenses.find(e => e.id === id);
    db.expenses = db.expenses.filter(e => e.id !== id);
    
    if (db.expenses.length === initialLength) {
      return { success: false, message: "Despesa não encontrada." };
    }

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Exclusão de Despesa",
      entityType: "system",
      entityId: id,
      details: `Despesa ${expense?.name} removida do sistema.`
    });
    
    await writeDb(db);
    revalidatePath('/recipes/expenses');
    return { success: true, message: "Despesa excluída com sucesso." };
  } catch (error) {
     console.error("Failed to delete expense:", error);
    return { success: false, message: "Erro ao excluir despesa." };
  }
}