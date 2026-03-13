'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { NotificationWithClient } from '@/lib/types';

export async function getNotificationsWithClient(): Promise<NotificationWithClient[]> {
  try {
    const { notifications, clients } = await readDb();
    
    const notificationsWithClient = notifications.map((notification) => {
      const client = clients.find((c) => c.id === notification.clientId);
      if (!client) {
        console.warn(`Client not found for notification ${notification.id}`);
        return null;
      }
      return { ...notification, client };
    }).filter((item): item is NotificationWithClient => item !== null);

    // DYNAMIC FOLLOW-UP NOTIFICATIONS
    const { contactHistory } = await readDb();
    const now = new Date();
    
    const followUpNotifications: NotificationWithClient[] = contactHistory
      .filter(h => h.followUpDate && !h.isResolved)
      .map(h => {
        const client = clients.find(c => c.id === h.clientId);
        if (!client) return null;
        
        const followDate = new Date(h.followUpDate as string);
        const isOverdue = followDate < now;
        
        return {
          id: `fup-${h.id}`,
          type: isOverdue ? "Follow-up Atrasado" : "Follow-up Aberto",
          message: `Retorno de ${h.type} (${h.subject}) agendado com ${h.contactedPerson}.`,
          isRead: false,
          createdAt: followDate.toISOString(),
          clientId: h.clientId,
          client
        } as NotificationWithClient;
      })
      .filter((n): n is NotificationWithClient => n !== null);

    // MOCK SIMULATION DATA
    const fallbackClient = clients[0] || { 
      id: "sim-client-1", razaoSocial: "Cliente Simulação LTDA", nomeFantasia: "Mock Client", 
      cpfCnpj: "00000000000000", endereco: "Rua Falsa", telefone: "00000", email: "mock@client", 
      responsaveis: [], areaAtuacao: "TI", vendedorResponsavelId: "1", createdAt: new Date().toISOString()
    };

    const mockNotifications: NotificationWithClient[] = [
      {
        id: "mock-fin-atraso",
        type: "Financeiro (Atrasado)",
        message: "Fatura #1029 com 5 dias de atraso. Entrar em contato com o financeiro.",
        isRead: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        clientId: fallbackClient.id,
        client: fallbackClient as any,
      },
      {
        id: "mock-fin-aberto",
        type: "Financeiro (Aberto)",
        message: "Fatura #1040 emitida. Pagamento previsto para amanhã.",
        isRead: false,
        createdAt: new Date().toISOString(),
        clientId: fallbackClient.id,
        client: fallbackClient as any,
      },
      {
        id: "mock-orc-atraso",
        type: "Orçamento (Atrasado)",
        message: "Orçamento #5502 sem resposta do cliente há mais de 15 dias.",
        isRead: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 16).toISOString(),
        clientId: fallbackClient.id,
        client: fallbackClient as any,
      },
      {
        id: "mock-orc-aberto",
        type: "Orçamento (Aberto)",
        message: "Orçamento #5530 visualizado pelo cliente. Aguardando feedback.",
        isRead: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        clientId: fallbackClient.id,
        client: fallbackClient as any,
      }
      // Removing mock Follows as we're injecting real ones now
    ];

    return [...mockNotifications, ...followUpNotifications, ...notificationsWithClient]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  } catch (error) {
    console.error('Failed to get notifications with client:', error);
    return [];
  }
}

export async function markNotificationAsRead(notificationId: string, resolvedBy: string = 'Usuário Logado') {
  try {
    const db = await readDb();

    // Lógica especial para encerrar Follow-ups reais que vêm do Histórico
    if (notificationId.startsWith('fup-')) {
      const historyId = notificationId.replace('fup-', '');
      const historyIndex = db.contactHistory.findIndex(h => h.id === historyId);

      if (historyIndex === -1) {
        return { success: false, message: 'Registro de follow-up não encontrado no histórico.' };
      }

      db.contactHistory[historyIndex].isResolved = true;
      db.contactHistory[historyIndex].resolvedAt = new Date().toISOString();
      db.contactHistory[historyIndex].resolvedBy = resolvedBy;

      await writeDb(db);
      revalidatePath('/notifications');
      return { success: true, message: 'Follow-up encerrado com sucesso.' };
    }

    // Lógica padrão para notificações normais no banco de dados
    const notificationIndex = db.notifications.findIndex(n => n.id === notificationId);

    if (notificationIndex === -1) {
      return { success: false, message: 'Notificação não encontrada.' };
    }

    db.notifications[notificationIndex].isRead = true;
    db.notifications[notificationIndex].resolvedAt = new Date().toISOString();
    db.notifications[notificationIndex].resolvedBy = resolvedBy;
    
    await writeDb(db);

    revalidatePath('/notifications');
    return { success: true, message: 'Notificação arquivada/encerrada.' };
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    return { success: false, message: 'Erro ao processar o encerramento.' };
  }
}
