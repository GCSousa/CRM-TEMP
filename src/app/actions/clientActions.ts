"use server";

import { revalidatePath } from "next/cache";
import { readDb, writeDb } from "@/lib/db";
import type { Client, ClientWithDetails, Responsavel, ActivityLog } from "@/lib/types";
import { clientSchema, type ClientSchema } from "./schema";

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
 * Basic list of clients
 */
export async function getClients(): Promise<Client[]> {
  try {
    const db = await readDb();
    return db.clients;
  } catch (error) {
    console.error("[Action] getClients:", error);
    return [];
  }
}

/**
 * Detailed client view with sales metrics
 */
export async function getClientDetails(id: string): Promise<ClientWithDetails | null> {
    try {
        const db = await readDb();
        const client = db.clients.find(c => c.id === id);

        if (!client) return null;

        const vendedorResponsavel = db.users.find(u => u.id === client.vendedorResponsavelId);
        const representanteVinculado = db.users.find(u => u.id === client.representanteVinculadoId);

        // Calculate sales metrics for closed budgets only
        const clientSales = db.budgets.filter(b => b.clientId === client.id && b.status === 'Fechado');
        const salesCount = clientSales.length;
        const salesValue = clientSales.reduce((sum, sale) => sum + sale.value, 0);
        const lastSaleDate = clientSales.length > 0
            ? clientSales.reduce((latest, sale) => 
                new Date(sale.createdAt) > new Date(latest.createdAt) ? sale : latest
              ).createdAt
            : undefined;

        return {
            ...client,
            vendedorResponsavel,
            representanteVinculado,
            salesCount,
            salesValue,
            lastSaleDate,
        };
    } catch (error) {
        console.error(`[Action] getClientDetails (${id}):`, error);
        return null;
    }
}

/**
 * List of clients with consolidated metrics for management tables
 */
export async function getClientsWithDetails(): Promise<ClientWithDetails[]> {
  try {
    const { clients, users, budgets } = await readDb();
    
    return clients.map(client => {
      const vendedorResponsavel = users.find(u => u.id === client.vendedorResponsavelId);
      const representanteVinculado = users.find(u => u.id === client.representanteVinculadoId);
      
      const clientSales = budgets.filter(b => b.clientId === client.id && b.status === 'Fechado');
      const salesCount = clientSales.length;
      const salesValue = clientSales.reduce((sum, sale) => sum + sale.value, 0);
      const lastSaleDate = clientSales.length > 0
        ? clientSales.reduce((latest, sale) => 
            new Date(sale.createdAt) > new Date(latest.createdAt) ? sale : latest
          ).createdAt
        : undefined;

      return {
        ...client,
        vendedorResponsavel,
        representanteVinculado,
        salesCount,
        salesValue,
        lastSaleDate,
      };
    }).sort((a, b) => a.nomeFantasia.localeCompare(b.nomeFantasia));
  } catch (error) {
    console.error("[Action] getClientsWithDetails:", error);
    return [];
  }
}

/**
 * Create or Update a client
 */
export async function upsertClient(data: ClientSchema) {
  const validation = clientSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const { id, responsavelNome, responsavelCargo, responsavelEmail, responsavelTelefone, ...clientData } = validation.data;
  const db = await readDb();
  const now = new Date().toISOString();

  const responsaveis: Responsavel[] = [{
    nome: responsavelNome,
    cargo: responsavelCargo,
    email: responsavelEmail,
    telefone: responsavelTelefone,
  }];

  let finalId = id;

  if (id) {
    // Update Logic
    const clientIndex = db.clients.findIndex(c => c.id === id);
    if (clientIndex === -1) return { success: false, message: "Cliente não encontrado." };
    
    db.clients[clientIndex] = { 
      ...db.clients[clientIndex], 
      ...clientData, 
      responsaveis,
      updatedAt: now 
    };

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Edição de Cliente",
      entityType: "client",
      entityId: id,
      details: `Dados do cliente ${clientData.nomeFantasia} foram atualizados.`
    });
  } else {
    // Create Logic
    finalId = `client-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newClient: Client = {
      id: finalId,
      ...clientData,
      responsaveis,
      createdAt: now,
      updatedAt: now
    };
    db.clients.push(newClient);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Criação de Cliente",
      entityType: "client",
      entityId: finalId,
      details: `Novo cliente ${clientData.nomeFantasia} cadastrado no sistema.`
    });
  }

  await writeDb(db);
  revalidatePath('/clients');
  if (id) revalidatePath(`/clients/${id}`);
  
  return { success: true, message: `Cliente ${id ? 'atualizado' : 'criado'} com sucesso!` };
}

/**
 * Import clients from CSV
 */
export async function importClients(clients: Omit<Client, 'id' | 'createdAt'>[]) {
  try {
    const db = await readDb();
    const now = new Date().toISOString();
    
    const newClients: Client[] = clients.map(c => ({
      id: `client-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      ...c,
      createdAt: now,
      updatedAt: now
    }));

    db.clients = [...(db.clients || []), ...newClients];
    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Importação em Massa",
      entityType: "client",
      details: `${newClients.length} clientes importados via planilha.`
    });

    revalidatePath('/clients');
    return { success: true, message: `${newClients.length} clientes importados com sucesso!` };
  } catch (error) {
    return { success: false, message: "Erro ao processar importação." };
  }
}

/**
 * Soft delete or remove client
 */
export async function deleteClient(id: string) {
  try {
    const db = await readDb();
    const client = db.clients.find(c => c.id === id);
    if (!client) return { success: false, message: "Cliente não encontrado." };
    
    // Check if client has budgets before deleting (prevent orphaned records)
    const hasBudgets = db.budgets.some(b => b.clientId === id);
    if (hasBudgets) {
      return { success: false, message: "Não é possível excluir um cliente com orçamentos vinculados." };
    }

    db.clients = db.clients.filter(c => c.id !== id);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Exclusão de Cliente",
      entityType: "client",
      entityId: id,
      details: `Cliente ${client.nomeFantasia} foi removido do sistema.`
    });

    await writeDb(db);
    revalidatePath('/clients');
    return { success: true, message: "Cliente excluído com sucesso." };
  } catch (error) {
     console.error("[Action] deleteClient:", error);
    return { success: false, message: "Erro ao excluir cliente." };
  }
}