'use server';

import { revalidatePath } from 'next/cache';
import { readDb, writeDb } from '@/lib/db';
import type { Settings, CompanySettings, AppearanceSettings, ActivityLog, DeveloperSettings } from '@/lib/types';
import { companySettingsSchema, appearanceSettingsSchema } from './schema';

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
 * Busca as configurações de Custo Homem/Hora.
 */
export async function getManHourSettings(): Promise<Settings> {
  try {
    const db = await readDb();
    return db.settings || { manHourCost: 0, productiveMen: 1, monthlyFixedCost: 5000 };
  } catch (error) {
    console.error("Failed to get man hour settings:", error);
    return { manHourCost: 0, productiveMen: 1, monthlyFixedCost: 5000 };
  }
}

/**
 * Atualiza as configurações de Custo Homem/Hora.
 */
export async function updateManHourSettings(settings: { cost: number; productiveMen: number; monthlyFixedCost: number; }) {
  try {
    if (settings.cost < 0 || settings.productiveMen < 0 || settings.monthlyFixedCost < 0) {
        return { success: false, message: 'Os valores não podem ser negativos.' };
    }

    const db = await readDb();
    db.settings = { 
        ...db.settings, 
        manHourCost: settings.cost,
        productiveMen: settings.productiveMen,
        monthlyFixedCost: settings.monthlyFixedCost,
    } as Settings;
    await writeDb(db);

    revalidatePath('/budgets/man-hour');
    return { success: true, message: 'Custo Homem/Hora atualizado com sucesso!' };
  } catch (error) {
    console.error('Failed to update man hour settings:', error);
    return { success: false, message: 'Erro ao atualizar as configurações.' };
  }
}

/**
 * Busca a configuração de desconto padrão.
 */
export async function getDiscountSettings(): Promise<number> {
  try {
    const db = await readDb();
    return db.settings?.defaultDiscount || 0;
  } catch (error) {
    console.error("Failed to get discount settings:", error);
    return 0;
  }
}

/**
 * Atualiza a porcentagem de desconto padrão.
 */
export async function updateDiscountSettings(discount: number) {
  try {
    if (discount < 0 || discount > 100) {
      return { success: false, message: 'O desconto deve estar entre 0 e 100%.' };
    }

    const db = await readDb();
    db.settings = {
      ...db.settings,
      defaultDiscount: discount,
    } as Settings;
    await writeDb(db);

    revalidatePath('/budgets/discount');
    return { success: true, message: 'Desconto padrão atualizado com sucesso!' };
  } catch (error) {
    console.error('Failed to update discount settings:', error);
    return { success: false, message: 'Erro ao atualizar o desconto.' };
  }
}

/**
 * Busca a margem alvo padrão.
 */
export async function getMarginSettings(): Promise<number> {
  try {
    const db = await readDb();
    return db.settings?.defaultMargin || 20; // Default 20% if not set
  } catch (error) {
    return 20;
  }
}

/**
 * Atualiza a margem alvo padrão.
 */
export async function updateMarginSettings(margin: number) {
  try {
    if (margin < -100 || margin > 1000) {
      return { success: false, message: 'A margem deve ser um valor válido.' };
    }

    const db = await readDb();
    db.settings = {
      ...db.settings,
      defaultMargin: margin,
    } as Settings;
    await writeDb(db);

    revalidatePath('/budgets/margin');
    return { success: true, message: 'Margem alvo atualizada com sucesso!' };
  } catch (error) {
    console.error('Failed to update margin settings:', error);
    return { success: false, message: 'Erro ao atualizar a margem.' };
  }
}

/**
 * Busca os dados da empresa emissora.
 */
export async function getCompanySettings(): Promise<CompanySettings | undefined> {
    try {
        const db = await readDb();
        return db.settings?.company;
    } catch (error) {
        console.error("Failed to get company settings:", error);
        return undefined;
    }
}

/**
 * Atualiza os dados da empresa emissora para fins fiscais.
 */
export async function updateCompanySettings(data: any) {
    try {
        const validation = companySettingsSchema.safeParse(data);
        if (!validation.success) {
            return { success: false, message: 'Dados fiscais inválidos.', errors: validation.error.flatten().fieldErrors };
        }

        const db = await readDb();
        db.settings = {
            ...db.settings,
            company: validation.data as CompanySettings
        } as Settings;
        await writeDb(db);

        revalidatePath('/settings/company');
        return { success: true, message: 'Dados da empresa atualizados com sucesso!' };
    } catch (error) {
        console.error('Failed to update company settings:', error);
        return { success: false, message: 'Erro ao atualizar os dados da empresa.' };
    }
}

/**
 * Busca configurações de aparência.
 */
export async function getAppearanceSettings(): Promise<AppearanceSettings> {
  try {
    const db = await readDb();
    return db.settings?.appearance || {
      companyName: "CODA",
      logoUrl: "",
      primaryColor: "25 82% 52%",
      borderRadius: "0.85rem",
      sidebarBranding: "both",
      fontFamily: "sans"
    };
  } catch (error) {
    return { 
      companyName: "CODA", 
      primaryColor: "25 82% 52%", 
      borderRadius: "0.85rem", 
      sidebarBranding: "both", 
      fontFamily: "sans" 
    };
  }
}

/**
 * Atualiza configurações de aparência.
 */
export async function updateAppearanceSettings(data: any) {
  try {
    const validation = appearanceSettingsSchema.safeParse(data);
    if (!validation.success) {
      return { success: false, message: 'Dados inválidos.', errors: validation.error.flatten().fieldErrors };
    }

    const db = await readDb();
    db.settings = {
      ...db.settings,
      appearance: validation.data as AppearanceSettings
    } as Settings;
    await writeDb(db);

    await addActivityLog({
      userId: "user-system",
      userName: "Administrador",
      action: "Alteração de Marca",
      entityType: "appearance",
      details: "Personalização do sistema atualizada (Cores/Logo/Nome/Radius)"
    });

    revalidatePath('/', 'layout');
    return { success: true, message: 'Aparência atualizada com sucesso!' };
  } catch (error) {
    console.error('Failed to update appearance:', error);
    return { success: false, message: 'Erro ao atualizar aparência.' };
  }
}

/**
 * Busca configurações de desenvolvimento.
 */
export async function getDeveloperSettings(): Promise<DeveloperSettings> {
  const db = await readDb();
  return db.settings?.developer || { version: "v1.0.0", notes: "Sistema iniciado.", updatedAt: new Date().toISOString() };
}

/**
 * Atualiza notas de desenvolvimento.
 */
export async function updateDeveloperSettings(notes: string, version: string) {
  try {
    const db = await readDb();
    db.settings = {
      ...db.settings,
      developer: {
        version,
        notes,
        updatedAt: new Date().toISOString()
      }
    } as Settings;
    await writeDb(db);
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}
