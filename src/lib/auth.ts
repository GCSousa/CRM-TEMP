import { cookies } from 'next/headers';
import { readDb } from './db';
import type { User, UserRole } from './types';
import { unstable_noStore as noStore } from 'next/cache';

/**
 * @fileoverview Utilitário de autenticação simulada para o protótipo.
 * Implementa a flag "DEIXE_ATIVA" para garantir acesso permanente como Admin em dev.
 */

export async function getCurrentUser(): Promise<User | null> {
  // Impede que o Next.js cacheie o resultado desta função
  noStore();
  
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('auth_user_id')?.value;

    const db = await readDb();
    
    // MODO "DEIXE ATIVA": Se não houver cookie, retorna o Administrador automaticamente
    if (!userId) {
      const defaultAdmin = db.users.find(u => u.role === 'administrador');
      return defaultAdmin || null;
    }

    // Busca o usuário no banco de dados pelo ID do cookie
    const user = db.users.find(u => u.id === userId);
    
    // Se o cookie existir mas o usuário não (ex: deletado), retorna o Admin como fallback
    if (!user) {
      const fallbackAdmin = db.users.find(u => u.role === 'administrador');
      return fallbackAdmin || null;
    }

    return user;
  } catch (error) {
    console.error("[Auth] Falha ao recuperar usuário:", error);
    return null;
  }
}

/**
 * Atalho para obter apenas a role do usuário logado.
 */
export async function getSessionRole(): Promise<UserRole | null> {
  const user = await getCurrentUser();
  return user?.role || null;
}
