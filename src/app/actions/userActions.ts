'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { User, ActivityLog } from '@/lib/types';
import { userSchema, type UserSchema } from './schema';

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

/**
 * Returns all active users
 */
export async function getUsers(): Promise<User[]> {
  try {
    const db = await readDb();
    return (db.users || []).sort((a,b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("[Action] getUsers:", error);
    return [];
  }
}

/**
 * Creates or updates user profiles
 */
export async function upsertUser(data: UserSchema) {
  const validation = userSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const { id, ...userData } = validation.data;
  const db = await readDb();
  const now = new Date().toISOString();

  if (id) {
    const userIndex = db.users.findIndex(u => u.id === id);
    if (userIndex === -1) return { success: false, message: "Usuário não encontrado." };
    
    db.users[userIndex] = { 
      ...db.users[userIndex], 
      ...userData,
      updatedAt: now 
    };

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Gestão de Usuário",
      entityType: "system",
      details: `Perfil de ${userData.name} foi atualizado.`
    });
  } else {
    const newId = `user-${Date.now()}`;
    const newUser: User = {
      id: newId,
      ...userData,
      createdAt: now,
      updatedAt: now
    };
    db.users.push(newUser);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Novo Usuário",
      entityType: "system",
      details: `Novo colaborador ${userData.name} convidado para a plataforma.`
    });
  }

  await writeDb(db);
  revalidatePath('/users');
  return { success: true, message: `Usuário ${id ? 'atualizado' : 'criado'} com sucesso!` };
}

/**
 * Removes a user if not associated with key entities
 */
export async function deleteUser(id: string) {
  try {
    const db = await readDb();
    const user = db.users.find(u => u.id === id);
    if (!user) return { success: false, message: "Usuário não encontrado." };
    
    // Validation: prevent deletion of users with active budgets or clients
    const isSalesperson = db.budgets.some(b => b.salespersonId === id);
    const isEstimator = db.budgets.some(b => b.estimatorId === id);
    const isResponsibleForClients = db.clients.some(c => c.vendedorResponsavelId === id);

    if (isSalesperson || isEstimator || isResponsibleForClients) {
      return { success: false, message: "Este usuário possui registros vinculados e não pode ser excluído." };
    }

    db.users = db.users.filter(p => p.id !== id);
    
    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Revogação de Acesso",
      entityType: "system",
      details: `O acesso do usuário ${user.name} foi revogado permanentemente.`
    });

    await writeDb(db);
    revalidatePath('/users');
    return { success: true, message: "Usuário excluído com sucesso." };
  } catch (error) {
     console.error("[Action] deleteUser:", error);
    return { success: false, message: "Erro ao excluir usuário." };
  }
}
