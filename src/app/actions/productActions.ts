'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Product, ActivityLog } from '@/lib/types';
import { productSchema, type ProductSchema } from './schema';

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

export async function getProducts(): Promise<Product[]> {
  try {
    const db = await readDb();
    return db.products.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Failed to get products:", error);
    return [];
  }
}

export async function upsertProduct(data: ProductSchema) {
  const validation = productSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const { id, ...productData } = validation.data;
  const db = await readDb();
  const now = new Date().toISOString();

  if (id) {
    // Update
    const productIndex = db.products.findIndex(p => p.id === id);
    if (productIndex === -1) {
      return { success: false, message: "Produto não encontrado." };
    }
    const updatedProduct: Product = { ...db.products[productIndex], ...productData, updatedAt: now };
    db.products[productIndex] = updatedProduct;

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Edição de Produto",
      entityType: "product",
      entityId: id,
      details: `Produto ${productData.name} atualizado.`
    });
  } else {
    // Create
    const newId = `prod-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newProduct: Product = {
      id: newId,
      description: productData.description || "",
      ...productData,
      createdAt: now,
      updatedAt: now
    };
    db.products.push(newProduct);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Criação de Produto",
      entityType: "product",
      entityId: newId,
      details: `Novo produto ${productData.name} cadastrado.`
    });
  }

  await writeDb(db);
  revalidatePath('/products');
  return { success: true, message: `Produto ${id ? 'atualizado' : 'criado'} com sucesso!` };
}

export async function importProducts(products: Omit<Product, 'id' | 'createdAt'>[]) {
  try {
    const db = await readDb();
    const now = new Date().toISOString();
    
    const newProducts: Product[] = products.map(p => ({
      id: `prod-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      ...p,
      createdAt: now,
      updatedAt: now
    }));

    db.products = [...(db.products || []), ...newProducts];
    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Importação em Massa",
      entityType: "product",
      details: `${newProducts.length} produtos importados via planilha.`
    });

    revalidatePath('/products');
    return { success: true, message: `${newProducts.length} produtos importados com sucesso!` };
  } catch (error) {
    return { success: false, message: "Erro ao processar importação." };
  }
}

export async function deleteProduct(id: string) {
  try {
    const db = await readDb();
    const initialLength = db.products.length;
    const product = db.products.find(p => p.id === id);
    db.products = db.products.filter(p => p.id !== id);
    
    if (db.products.length === initialLength) {
      return { success: false, message: "Produto não encontrado." };
    }

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Exclusão de Produto",
      entityType: "product",
      entityId: id,
      details: `Produto ${product?.name} removido do sistema.`
    });
    
    await writeDb(db);
    revalidatePath('/products');
    return { success: true, message: "Produto excluído com sucesso." };
  } catch (error) {
     console.error("Failed to delete product:", error);
    return { success: false, message: "Erro ao excluir produto." };
  }
}