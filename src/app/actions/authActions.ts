'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { UserRole, ActivityLog } from '@/lib/types';
import { getCurrentUser } from '@/lib/auth';

/**
 * @fileoverview Server Actions para gerenciamento de sessão real.
 * Otimizado para Next.js 15 com persistência robusta.
 */

export async function login(email: string, password?: string) {
  try {
    const db = await readDb();
    
    // Busca o usuário pelo e-mail
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return { success: false, message: "E-mail não cadastrado na CODA AUTOMAÇÃO." };
    }

    // Validação de senha padrão (coda123)
    if (password && user.password && user.password !== password) {
        return { success: false, message: "Senha incorreta para este acesso." };
    }

    const cookieStore = await cookies();
    
    // Define o cookie de sessão
    cookieStore.set('auth_user_id', user.id, {
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 dias
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    // Invalida o cache para que o layout e a sidebar reconheçam a nova role
    revalidatePath('/', 'layout');
    
    return { success: true };
  } catch (error) {
    console.error('[Auth Error] login:', error);
    return { success: false, message: "Erro interno ao processar login." };
  }
}

/**
 * Permite a um desenvolvedor assumir o papel de outro usuário.
 * Registra a ação no log de auditoria antes da troca de identidade.
 */
export async function impersonateRole(role: UserRole) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Sessão expirada." };

    const db = await readDb();
    const targetUser = db.users.find(u => u.role === role);

    if (!targetUser) return { success: false, message: "Perfil alvo não localizado." };

    // 1. Registra no Log de Auditoria
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      action: "Assumir Papel",
      entityType: "auth",
      details: `O usuário ${currentUser.name} (${currentUser.role}) assumiu a visão de: ${role} (${targetUser.name})`
    };
    
    db.logs = db.logs || [];
    db.logs.push(newLog);
    await writeDb(db);

    // 2. Grava a nova identidade no cookie
    const cookieStore = await cookies();
    cookieStore.set('auth_user_id', targetUser.id, {
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      httpOnly: true,
      sameSite: 'lax',
    });

    // Força a atualização total
    revalidatePath('/', 'layout');

    return { success: true };
  } catch (error) {
    console.error('[Auth Error] impersonateRole:', error);
    return { success: false, message: "Erro ao trocar de perfil." };
  }
}

export async function logout() {
  try {
    const cookieStore = await cookies();
    // Limpa o cookie definindo-o como vazio e expirado
    cookieStore.set('auth_user_id', '', { 
      path: '/', 
      maxAge: 0,
      expires: new Date(0) 
    });
    
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}
