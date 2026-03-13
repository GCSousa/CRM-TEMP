"use server";

import { revalidatePath } from "next/cache";
import { readDb, writeDb } from "@/lib/db";
import type { Service, ActivityLog } from "@/lib/types";
import { serviceSchema, type ServiceSchema } from "./schema";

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

export async function getServices(): Promise<Service[]> {
  try {
    const db = await readDb();
    return db.services.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Failed to get services:", error);
    return [];
  }
}

export async function upsertService(data: ServiceSchema) {
  const validation = serviceSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const { id, ...serviceData } = validation.data;
  const db = await readDb();
  const now = new Date().toISOString();
  
  if (serviceData.serviceType === 'derivado' && serviceData.percentage != null) {
      serviceData.cost = 0; // Cost is calculated dynamically in the budget.
      serviceData.unit = '%';
  }

  if (id) {
    // Update
    const serviceIndex = db.services.findIndex(s => s.id === id);
    if (serviceIndex === -1) {
      return { success: false, message: "Serviço não encontrado." };
    }
    const updatedService: Service = { ...db.services[serviceIndex], ...serviceData, updatedAt: now };
    db.services[serviceIndex] = updatedService;

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Edição de Serviço",
      entityType: "system",
      entityId: id,
      details: `Serviço ${serviceData.name} atualizado.`
    });
  } else {
    // Create
    const newId = `serv-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newService: Service = {
      id: newId,
      description: serviceData.description || "",
      ...serviceData,
      createdAt: now,
      updatedAt: now
    };
    db.services.push(newService);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Criação de Serviço",
      entityType: "system",
      entityId: newId,
      details: `Novo serviço ${serviceData.name} cadastrado.`
    });
  }

  await writeDb(db);
  revalidatePath('/services');
  return { success: true, message: `Serviço ${id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function importServices(services: Omit<Service, 'id' | 'createdAt'>[]) {
  try {
    const db = await readDb();
    const now = new Date().toISOString();
    
    const newServices: Service[] = services.map(s => ({
      id: `serv-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      ...s,
      createdAt: now,
      updatedAt: now
    }));

    db.services = [...(db.services || []), ...newServices];
    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Importação em Massa",
      entityType: "system",
      details: `${newServices.length} serviços importados via planilha.`
    });

    revalidatePath('/services');
    return { success: true, message: `${newServices.length} serviços importados com sucesso!` };
  } catch (error) {
    return { success: false, message: "Erro ao processar importação." };
  }
}

export async function deleteService(id: string) {
  try {
    const db = await readDb();
    const initialLength = db.services.length;
    const service = db.services.find(s => s.id === id);
    db.services = db.services.filter(s => s.id !== id);
    
    if (db.services.length === initialLength) {
      return { success: false, message: "Serviço não encontrado." };
    }

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Exclusão de Serviço",
      entityType: "system",
      entityId: id,
      details: `Serviço ${service?.name} removido do sistema.`
    });
    
    await writeDb(db);
    revalidatePath('/services');
    return { success: true, message: "Serviço excluído com sucesso." };
  } catch (error) {
     console.error("Failed to delete service:", error);
    return { success: false, message: "Erro ao excluir serviço." };
  }
}