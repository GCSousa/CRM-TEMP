
'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Budget, BudgetStatus, BudgetWithDetails, BillingStatus, ProjectStatus, ActivityLog, BudgetItem } from '@/lib/types';
import { createBudgetSchema, type CreateBudgetSchema } from './schema';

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
 * Busca todos os orçamentos carregando as relações de Cliente, Vendedor, Orçamentista e Condição de Pagamento.
 */
export async function getBudgetsWithDetails(): Promise<BudgetWithDetails[]> {
  try {
    const { budgets, clients, users, paymentTerms } = await readDb();
    
    const budgetsWithDetails = budgets.map((budget) => {
      const client = clients.find((c) => c.id === budget.clientId);
      if (!client) return null;

      const salesperson = users.find(u => u.id === budget.salespersonId);
      const estimator = users.find(u => u.id === budget.estimatorId);
      const paymentTerm = paymentTerms.find(t => t.id === budget.paymentTermId);

      return { 
        ...budget, 
        client, 
        salesperson, 
        estimator,
        paymentTerm
      };
    });
    
    return (budgetsWithDetails.filter((b) => b !== null) as BudgetWithDetails[])
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('[Action] getBudgetsWithDetails:', error);
    return [];
  }
}

/**
 * Busca um orçamento específico pelo ID com todos os detalhes.
 */
export async function getBudgetById(id: string): Promise<BudgetWithDetails | null> {
  try {
    const budgets = await getBudgetsWithDetails();
    return budgets.find(b => b.id === id) || null;
  } catch (error) {
    return null;
  }
}

/**
 * Cria um novo orçamento no sistema.
 */
export async function createBudget(data: CreateBudgetSchema) {
  try {
    const validation = createBudgetSchema.safeParse(data);
    if (!validation.success) {
      return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
    }

    const db = await readDb();
    
    const clientBudgets = db.budgets.filter(b => b.clientId === validation.data.clientId);
    const nextSequence = clientBudgets.length + 1;
    const formattedSequence = String(nextSequence).padStart(3, '0');
    const currentYear = new Date().getFullYear();
    const clientShortId = validation.data.clientId.split('-').pop() || '0';
    const newId = `${currentYear}-${clientShortId}-${formattedSequence}`;
    
    // Cálculo financeiro robusto
    const subtotal = validation.data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const totalCost = validation.data.items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);
    
    // Impostos calculados sobre a venda bruta
    const taxTotal = validation.data.taxes.reduce((sum, tax) => sum + (subtotal * (tax.percentage / 100)), 0);
    
    // Encargos financeiros por prazo
    let termImpact = 0;
    if (validation.data.paymentTermId) {
        const term = db.paymentTerms.find(t => t.id === validation.data.paymentTermId);
        if (term) {
            const impactPct = term.installments.reduce((sum, i) => sum + i.percentage, 0);
            termImpact = subtotal * (impactPct / 100);
        }
    }

    // A Margem (Markup) é aplicada sobre o valor base para AUMENTAR o valor final
    const baseValue = subtotal + taxTotal + termImpact;
    const marginAmount = (baseValue * (validation.data.margin / 100));
    const valueWithMargin = baseValue + marginAmount;
    
    // O desconto é aplicado após a margem
    const discountAmount = (valueWithMargin * (validation.data.discount / 100));
    const finalValue = valueWithMargin - discountAmount;

    const newBudget: Budget = {
      id: newId,
      os: `OS-${newId}`,
      status: 'Pendente',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      value: finalValue,
      cost: totalCost,
      ...validation.data,
      commissions: validation.data.commissions.map(c => ({
          id: c.id,
          name: c.name,
          percentage: c.percentage,
          fixedCost: c.fixedCost,
          type: 'externo'
      }))
    };

    db.budgets.push(newBudget);
    await writeDb(db);

    await addActivityLog({
      userId: validation.data.salespersonId,
      userName: "Sistema",
      action: "Criação de Orçamento",
      entityType: "budget",
      entityId: newId,
      details: `Orçamento ${newId} criado para o cliente ${validation.data.clientId}. Valor: R$ ${finalValue.toFixed(2)}`
    });

    revalidatePath('/budgets');
    revalidatePath('/');
    return { success: true, message: 'Orçamento criado com sucesso!', data: newBudget };
  } catch (error) {
    console.error('[Action] createBudget:', error);
    return { success: false, message: 'Erro ao criar orçamento.' };
  }
}

/**
 * Atualiza o status de um orçamento.
 */
export async function updateBudgetStatus(budgetId: string, status: BudgetStatus) {
  try {
    const db = await readDb();
    const budgetIndex = db.budgets.findIndex((b) => b.id === budgetId);

    if (budgetIndex === -1) {
      return { success: false, message: 'Orçamento não encontrado.' };
    }

    const oldStatus = db.budgets[budgetIndex].status;
    const now = new Date().toISOString();
    db.budgets[budgetIndex].status = status;
    db.budgets[budgetIndex].updatedAt = now;
    
    if (status === 'Fechado') {
      db.budgets[budgetIndex].closedDate = now;
      db.budgets[budgetIndex].billingStatus = 'A faturar';
      db.budgets[budgetIndex].projectStatus = 'Não iniciado';
    } else if (status === 'Enviado') {
      db.budgets[budgetIndex].sentDate = now;
    }

    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Sistema",
      action: "Alteração de Status",
      entityType: "budget",
      entityId: budgetId,
      details: `Status do orçamento ${budgetId} alterado de ${oldStatus} para ${status}`
    });

    revalidatePath('/budgets');
    revalidatePath('/billing');
    revalidatePath('/');
    return { success: true, message: 'Status do orçamento atualizado.' };
  } catch (error) {
    console.error('[Action] updateBudgetStatus:', error);
    return { success: false, message: 'Erro ao atualizar status.' };
  }
}

/**
 * Atualiza o status do projeto.
 */
export async function updateProjectStatus(budgetId: string, status: ProjectStatus) {
  try {
    const db = await readDb();
    const budgetIndex = db.budgets.findIndex((b) => b.id === budgetId);

    if (budgetIndex === -1) return { success: false, message: 'Orçamento não encontrado.' };

    db.budgets[budgetIndex].projectStatus = status;
    db.budgets[budgetIndex].updatedAt = new Date().toISOString();

    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Sistema",
      action: "Status do Projeto",
      entityType: "budget",
      entityId: budgetId,
      details: `Execução do projeto ${budgetId} movida para: ${status}`
    });

    revalidatePath('/billing');
    return { success: true, message: 'Status do projeto atualizado.' };
  } catch (error) {
    console.error('[Action] updateProjectStatus:', error);
    return { success: false, message: 'Erro ao atualizar status do projeto.' };
  }
}

/**
 * Atualiza o status de faturamento de um orçamento fechado.
 */
export async function updateBillingStatus(budgetId: string, status: BillingStatus, invoiceNumber?: string) {
  try {
    const db = await readDb();
    const budgetIndex = db.budgets.findIndex((b) => b.id === budgetId);

    if (budgetIndex === -1) {
      return { success: false, message: 'Orçamento não encontrado.' };
    }

    db.budgets[budgetIndex].billingStatus = status;
    if (invoiceNumber) {
      db.budgets[budgetIndex].invoiceNumber = invoiceNumber;
    }
    db.budgets[budgetIndex].updatedAt = new Date().toISOString();

    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Sistema",
      action: "Faturamento",
      entityType: "budget",
      entityId: budgetId,
      details: `Status de faturamento do orçamento ${budgetId} alterado para ${status}`
    });

    revalidatePath('/billing');
    revalidatePath('/budgets');
    return { success: true, message: 'Status de faturamento atualizado.' };
  } catch (error) {
    console.error('[Action] updateBillingStatus:', error);
    return { success: false, message: 'Erro ao atualizar faturamento.' };
  }
}
