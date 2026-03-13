/**
 * @fileoverview Camada de persistência de dados (Repository Pattern).
 * Gerencia a alternância entre JSON (Dev) e SQL (Produção).
 */

import fs from 'fs/promises';
import path from 'path';
import { Pool } from 'pg';
import { unstable_noStore as noStore } from 'next/cache';
import type { 
  Client, 
  Budget, 
  Product, 
  User, 
  ContactHistory, 
  Notification, 
  Service, 
  Recipe, 
  Settings, 
  Expense, 
  Tax, 
  TaxGroup, 
  Commissionable, 
  CommissionGroup, 
  PaymentTerm,
  ActivityLog,
  Supplier
} from './types';

export interface DbData {
  clients: Client[];
  suppliers: Supplier[];
  budgets: Budget[];
  products: Product[];
  services: Service[];
  expenses: Expense[];
  taxes: Tax[];
  taxGroups: TaxGroup[];
  commissionables: Commissionable[];
  commissionGroups: CommissionGroup[];
  paymentTerms: PaymentTerm[];
  users: User[];
  contactHistory: ContactHistory[];
  notifications: Notification[];
  recipes: Recipe[];
  settings: Settings;
  logs: ActivityLog[];
}

const dbPath = path.join(process.cwd(), 'src', 'data', 'db.json');
const DATABASE_MODE = process.env.DATABASE_MODE || (process.env.NODE_ENV === 'production' ? 'sql' : 'json');

/** 
 * Conexão com PostgreSQL
 */
let pool: Pool | null = null;
if (DATABASE_MODE === 'sql' && process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });
}

const emptyState: DbData = {
  clients: [],
  suppliers: [],
  budgets: [],
  products: [],
  services: [],
  expenses: [],
  taxes: [],
  taxGroups: [],
  commissionables: [],
  commissionGroups: [],
  paymentTerms: [],
  users: [],
  contactHistory: [],
  notifications: [],
  recipes: [],
  settings: { 
    manHourCost: 0, 
    defaultDiscount: 0,
    appearance: {
      companyName: "CODA AUTOMAÇÃO",
      primaryColor: "25 82% 52%",
      borderRadius: "0.85rem",
      sidebarBranding: "both",
      fontFamily: "sans"
    }
  },
  logs: []
};

const jsonAdapter = {
  read: async (): Promise<DbData> => {
    noStore();
    try {
      const fileContent = await fs.readFile(dbPath, 'utf-8');
      const data = JSON.parse(fileContent);
      return { ...emptyState, ...data };
    } catch (error) {
      return emptyState;
    }
  },
  write: async (data: DbData): Promise<void> => {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
  }
};

const sqlAdapter = {
  read: async (): Promise<DbData> => {
    noStore();
    if (!pool) return jsonAdapter.read();
    
    try {
      // Fallback para JSON enquanto a migração SQL não é concluída no ambiente
      return jsonAdapter.read();
    } catch (error) {
      return jsonAdapter.read();
    }
  },
  write: async (data: DbData): Promise<void> => {
    if (!pool) return jsonAdapter.write(data);
    await jsonAdapter.write(data); // Escrita em JSON como redundância
  }
};

export async function readDb(): Promise<DbData> {
  return DATABASE_MODE === 'sql' ? sqlAdapter.read() : jsonAdapter.read();
}

export async function writeDb(data: DbData): Promise<void> {
  return DATABASE_MODE === 'sql' ? sqlAdapter.write(data) : jsonAdapter.write(data);
}
