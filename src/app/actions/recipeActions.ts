
'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Recipe } from '@/lib/types';
import { recipeSchema, type RecipeSchema } from './schema';

export async function getRecipes(): Promise<Recipe[]> {
  try {
    const db = await readDb();
    return db.recipes || [];
  } catch (error) {
    console.error("Failed to get recipes:", error);
    return [];
  }
}

/**
 * Busca uma receita específica pelo ID.
 */
export async function getRecipeById(id: string): Promise<Recipe | null> {
  try {
    const recipes = await getRecipes();
    return recipes.find(r => r.id === id) || null;
  } catch (error) {
    return null;
  }
}

export async function upsertRecipe(data: RecipeSchema) {
  const validation = recipeSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
  }

  const { id, ...recipeData } = validation.data;
  const db = await readDb();

  const recipeWithItemIds: Recipe = {
    id: id || `recipe-${Date.now()}`,
    ...recipeData,
    items: recipeData.items.map(item => ({...item, id: item.id.startsWith('new-') ? `ri-${Date.now()}-${Math.random().toString(36).substring(2, 9)}` : item.id})),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  if (id) {
    // Update
    const recipeIndex = db.recipes.findIndex(p => p.id === id);
    if (recipeIndex === -1) {
      return { success: false, message: "Receita não encontrada." };
    }
    db.recipes[recipeIndex] = { ...db.recipes[recipeIndex], ...recipeWithItemIds };
  } else {
    // Create
    db.recipes.push(recipeWithItemIds);
  }

  await writeDb(db);
  revalidatePath('/recipes');
  return { success: true, message: `Receita ${id ? 'atualizada' : 'criada'} com sucesso!` };
}

export async function deleteRecipe(id: string) {
  try {
    const db = await readDb();
    const initialLength = db.recipes.length;
    db.recipes = db.recipes.filter(p => p.id !== id);
    
    if (db.recipes.length === initialLength) {
      return { success: false, message: "Receita não encontrada." };
    }
    
    await writeDb(db);
    revalidatePath('/recipes');
    return { success: true, message: "Receita excluída com sucesso." };
  } catch (error) {
     console.error("Failed to delete recipe:", error);
    return { success: false, message: "Erro ao excluir receita." };
  }
}
