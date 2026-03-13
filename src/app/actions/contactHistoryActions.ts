'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { ContactHistory, ContactHistoryWithClient } from '@/lib/types';
import { contactHistorySchema, type ContactHistorySchema } from './schema';

export async function getContactHistoryWithClient(): Promise<ContactHistoryWithClient[]> {
  try {
    const { contactHistory, clients } = await readDb();
    const historyWithClient = contactHistory.map((historyItem) => {
      const client = clients.find((c) => c.id === historyItem.clientId);
      if (!client) {
        console.warn(`Client not found for contact history ${historyItem.id}`);
        return null;
      }
      return { ...historyItem, client };
    });

    return historyWithClient
        .filter((item): item is ContactHistoryWithClient => item !== null)
        .sort((a, b) => new Date(b.contactDate).getTime() - new Date(a.contactDate).getTime());

  } catch (error) {
    console.error('Failed to get contact history with client:', error);
    return [];
  }
}

export async function upsertContactHistory(data: ContactHistorySchema) {
  const validation = contactHistorySchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const db = await readDb();
  const { id, ...historyData } = validation.data;
  const now = new Date().toISOString();

  if (id) {
    const index = db.contactHistory.findIndex(h => h.id === id);
    if (index !== -1) {
      db.contactHistory[index] = { ...db.contactHistory[index], ...historyData, followUpDate: historyData.followUpDate || undefined, updatedAt: now };
    }
  } else {
    const newId = `hist-${Date.now()}`;
    const newHistory: ContactHistory = {
      id: newId,
      ...historyData,
      followUpDate: historyData.followUpDate || undefined,
      createdAt: now,
      updatedAt: now
    };
    db.contactHistory.push(newHistory);
  }

  await writeDb(db);
  revalidatePath('/history');
  return { success: true, message: `Interação ${id ? 'atualizada' : 'registrada'} com sucesso!` };
}

export async function deleteContactHistory(id: string) {
  const db = await readDb();
  db.contactHistory = db.contactHistory.filter(h => h.id !== id);
  await writeDb(db);
  revalidatePath('/history');
  return { success: true, message: "Registro excluído com sucesso." };
}

export async function resolveFollowUp(id: string) {
  const db = await readDb();
  const index = db.contactHistory.findIndex(h => h.id === id);
  if (index !== -1) {
    db.contactHistory[index].isResolved = true;
    db.contactHistory[index].updatedAt = new Date().toISOString();
    await writeDb(db);
    revalidatePath('/history');
    return { success: true };
  }
  return { success: false };
}
