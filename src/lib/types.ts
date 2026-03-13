/**
 * @fileoverview Definições de tipos e constantes globais do sistema.
 * Centraliza as interfaces para garantir consistência entre o banco de dados e a interface.
 */

export const BUDGET_STATUSES = ['Pendente', 'Enviado', 'Fechado', 'Perdido', 'Cancelado'] as const;
/** Status possíveis de um orçamento no fluxo comercial */
export type BudgetStatus = typeof BUDGET_STATUSES[number];

export const PROJECT_STATUSES = ['Não iniciado', 'Em andamento', 'Concluído', 'Em espera', 'Cancelado'] as const;
/** Status de execução do projeto após o fechamento */
export type ProjectStatus = typeof PROJECT_STATUSES[number];

export const BILLING_STATUSES = ['A faturar', 'Liberado', 'Faturado', 'Atrasado'] as const;
/** Status financeiro do faturamento */
export type BillingStatus = typeof BILLING_STATUSES[number];

export const USER_ROLES = [
  'administrador', 
  'orcamentista', 
  'desenvolvedor', 
  'vendedor', 
  'representante', 
  'usuario_padrao', 
  'compras', 
  'financeiro'
] as const;
/** Funções de acesso e permissão no sistema */
export type UserRole = typeof USER_ROLES[number];

export const CONTACT_TYPES = ['WhatsApp', 'E-mail', 'Telefone', 'Visita Técnica', 'Outros'] as const;
/** Meios de comunicação registrados no histórico de cobrança */
export type ContactType = typeof CONTACT_TYPES[number];

export const NOTIFICATION_TYPES = ['Parcela Vencida', 'NF Pendente', 'Faturamento Atrasado', 'Promessa Vencida', 'Follow-up Atrasado', 'Orçamento Atrasado'] as const;
/** Categorias de alertas focados em cobrança e faturamento */
export type NotificationType = typeof NOTIFICATION_TYPES[number];

export const BUDGET_ITEM_TYPES = ['Produto', 'Serviço', 'Despesa'] as const;
/** Categorias de itens dentro de um orçamento */
export type BudgetItemType = typeof BUDGET_ITEM_TYPES[number];

export const RECIPE_ITEM_TYPES = ['Produto', 'Serviço', 'Despesa'] as const;
/** Tipos de itens que podem compor uma receita (composição padrão) */
export type RecipeItemType = typeof RECIPE_ITEM_TYPES[number];

export const SERVICE_TYPES = ['padrão', 'derivado'] as const;
/** Define se o custo do serviço é fixo ou calculado sobre outros itens */
export type ServiceType = typeof SERVICE_TYPES[number];

export const COMMISSIONABLE_TYPES = ['interno', 'externo'] as const;
/** Define se o beneficiário da comissão é um usuário do sistema ou terceiro */
export type CommissionableType = typeof COMMISSIONABLE_TYPES[number];

export const TAX_REGIMES = ['Simples Nacional', 'Lucro Presumido', 'Lucro Real'] as const;
/** Regimes tributários brasileiros */
export type TaxRegime = typeof TAX_REGIMES[number];

/**
 * Interface base para todas as entidades do sistema.
 * Garante campos de auditoria e identificação únicos.
 */
export interface BaseEntity {
  /** Identificador único universal (UUID ou ID serial) */
  id: string;
  /** Data de criação no formato ISO */
  createdAt: string;
  /** Data da última modificação no formato ISO */
  updatedAt?: string;
}

/** Representa um log de atividade para auditoria */
export interface ActivityLog extends BaseEntity {
  userId: string;
  userName: string;
  action: string;
  entityType: 'budget' | 'client' | 'product' | 'system' | 'appearance' | 'supplier' | 'auth';
  entityId?: string;
  details?: string;
}

/** Representa um item específico dentro de um orçamento gerado */
export interface BudgetItem {
  id: string;
  type: BudgetItemType;
  description: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  /** Snapshot fiscal: NCM para produtos */
  ncm?: string;
  /** Snapshot fiscal: CFOP para produtos */
  cfop?: string;
  /** Snapshot fiscal: Código municipal para serviços */
  serviceCode?: string;
}

/** Informações de contato de uma pessoa física vinculada a um cliente jurídico */
export interface Responsavel {
  nome: string;
  cargo: string;
  email?: string;
  telefone?: string;
}

/** Cadastro de cliente */
export interface Client extends BaseEntity {
  razaoSocial: string;
  nomeFantasia: string;
  cpfCnpj: string;
  inscricaoEstadual?: string;
  inscricaoMunicipal?: string;
  endereco: string;
  telefone: string;
  email: string;
  responsaveis: Responsavel[];
  areaAtuacao: string;
  /** ID do usuário responsável pela conta (Vendedor) */
  vendedorResponsavelId: string;
  /** ID do usuário que atua como representante vinculado (opcional) */
  representanteVinculadoId?: string;
  observacoes?: string;
  /** Etiquetas para organização visual (Módulo 7) */
  tags?: string[];
}

/** Cadastro de Fornecedor */
export interface Supplier extends BaseEntity {
  razaoSocial: string;
  nomeFantasia: string;
  cpfCnpj: string;
  email: string;
  telefone: string;
  endereco: string;
  categoria: string;
  observacoes?: string;
}

/** Registro de interação financeira/cobrança */
export interface ContactHistory extends BaseEntity {
  clientId: string;
  contactedPerson: string;
  type: string;
  subject: string;
  contactDate: string; 
  /** Data sugerida para o próximo follow-up de pagamento */
  followUpDate?: string;
  /** Indica se o follow-up foi concluído */
  isResolved?: boolean;
  /** Data de encerramento do follow-up */
  resolvedAt?: string;
  /** Usuário que encerrou o follow-up */
  resolvedBy?: string;
}

/** Alertas do sistema para o setor financeiro */
export interface Notification extends BaseEntity {
    clientId: string;
    type: string;
    message: string;
    isRead: boolean;
    resolvedAt?: string;
    resolvedBy?: string;
}

/** Cliente estendido com métricas de performance calculadas em tempo real */
export interface ClientWithDetails extends Client {
  vendedorResponsavel?: User;
  representanteVinculado?: User;
  salesCount?: number;
  salesValue?: number;
  lastSaleDate?: string;
}

/** Definição de alíquota tributária */
export interface Tax {
  id: string;
  name: string;
  percentage: number;
}

/** Agrupamento de impostos para aplicação em massa */
export interface TaxGroup {
  id: string;
  name: string;
  taxIds: string[];
}

/** Regra de comissionamento */
export interface Commissionable {
  id: string;
  name: string;
  type: CommissionableType;
  /** Link opcional para um usuário do sistema */
  userId?: string;
  percentage: number;
  /** Valor fixo somado à porcentagem */
  fixedCost: number;
}

/** Agrupamento de regras de comissão */
export interface CommissionGroup {
  id: string;
  name: string;
  commissionableIds: string[];
}

/** Representa uma parcela de pagamento */
export interface PaymentInstallment {
  /** Dias a partir da data de faturamento */
  days: number;
  /** Acréscimo financeiro aplicado a esta parcela */
  percentage: number;
}

/** Condição comercial de pagamento */
export interface PaymentTerm extends BaseEntity {
  name: string;
  installments: PaymentInstallment[];
}

/** Entidade principal do sistema: Orçamento / Proposta Comercial */
export interface Budget extends BaseEntity {
  /** Número da Ordem de Serviço ou Proposta */
  os: string;
  title: string;
  description?: string;
  /** Comunicação interna entre vendedor e orçamentista (Módulo 6.2) */
  internalNotes?: string;
  clientId: string;
  salespersonId: string;
  estimatorId: string;
  status: BudgetStatus;
  /** Valor bruto de venda após impostos e encargos */
  value: number;
  /** Custo industrial total calculado */
  cost: number;
  items: BudgetItem[];
  /** Snapshot dos impostos aplicados no momento da criação */
  taxes: Tax[];
  /** Snapshot das comissões aplicadas no momento da criação */
  commissions: Commissionable[];
  paymentTermId?: string;
  sentDate?: string;
  closedDate?: string;
  deliveryDate?: string;
  businessType?: string;
  projectStatus?: ProjectStatus;
  billingStatus?: BillingStatus;
  invoiceNumber?: string;
  /** Porcentagem de desconto aplicada manualmente no fechamento */
  discount: number;
  /** Margem de lucro adicional (Markup) aplicada no fechamento */
  margin: number;
  /** Probabilidade de fechamento em porcentagem (Forecast) */
  probability: number;
  /** Etiquetas para organização visual (Módulo 7) */
  tags?: string[];
  /** Links para documentos anexos (Módulo 4.1) */
  attachments?: { name: string; url: string }[];
}

/** Orçamento com dados relacionais carregados */
export interface BudgetWithDetails extends Budget {
  client: Client;
  salesperson?: User;
  estimator?: User;
  paymentTerm?: PaymentTerm;
}

/** Produto físico ou material */
export interface Product extends BaseEntity {
  name: string;
  description: string;
  price: number;
  cost: number;
  unit?: string;
  lastQuotedDate?: string;
  deliveryTime?: string;
  observations?: string;
  /** Nomenclatura Comum do Mercosul (Fiscal) */
  ncm?: string;
  /** Código Fiscal de Operações e Prestações (Fiscal) */
  cfop?: string;
}

/** Mão de obra ou serviço técnico */
export interface Service extends BaseEntity {
  name: string;
  description: string;
  cost: number;
  unit?: string;
  serviceType?: ServiceType;
  /** Utilizado apenas se o serviço for do tipo 'derivado' */
  percentage?: number;
  /** Lista de serviços base para cálculo de porcentagem */
  derivedFromServiceIds?: string[];
  /** Código de Serviço LC 116/03 (Fiscal) */
  serviceCode?: string;
}

/** Custos indiretos como frete, hospedagem ou alimentação */
export interface Expense extends BaseEntity {
  name: string;
  description?: string;
  cost: number;
  unit?: string;
  /** Se true, o custo é calculated como porcentagem dos produtos */
  isDerived?: boolean;
  percentage?: number;
}

/** Usuário do sistema */
export interface User extends BaseEntity {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  avatarUrl?: string;
}

/** Histórico com dados do cliente carregados */
export interface ContactHistoryWithClient extends ContactHistory {
  client: Client;
}

/** Notificação com dados do cliente carregados */
export interface NotificationWithClient extends Notification {
  client: Client;
}

/** Item de composição de uma receita */
export interface RecipeItem {
  id: string;
  /** ID da entidade relacionada (Product, Service ou Expense) */
  itemId: string;
  itemType: RecipeItemType;
  quantity: number;
}

/** Template de orçamento or "kit" pré-definido */
export interface Recipe extends BaseEntity {
  name: string;
  description?: string;
  items: RecipeItem[];
}

/** Configurações da empresa emissora das notas */
export interface CompanySettings {
  razaoSocial: string;
  cnpj: string;
  inscricaoEstadual?: string;
  inscricaoMunicipal?: string;
  endereco: string;
  email: string;
  telefone: string;
  regimeTributario: TaxRegime;
}

/** Configurações de aparência e marca */
export interface AppearanceSettings {
  companyName: string;
  logoUrl?: string;
  primaryColor: string; // Ex: "25 82% 52%" (HSL)
  borderRadius: "0rem" | "0.5rem" | "0.85rem" | "1.5rem";
  sidebarBranding: "logo" | "name" | "both";
  fontFamily: "sans" | "serif" | "mono";
}

/** Configurações específicas para desenvolvedores */
export interface DeveloperSettings {
  version: string;
  notes: string;
  updatedAt: string;
}

/** Configurações globais de custos e cálculos */
export interface Settings {
  /** Valor base do custo homem/hora industrial */
  manHourCost: number;
  /** Quantidade de colaboradores produtivos para cálculo de rateio */
  productiveMen?: number;
  /** Despesa fixa mensal da organização */
  monthlyFixedCost?: number;
  /** Desconto sugerido para novos orçamentos */
  defaultDiscount?: number;
  /** Margem de lucro alvo (Módulo 6) */
  defaultMargin?: number;
  /** Dados da empresa emissora */
  company?: CompanySettings;
  /** Configurações visuais */
  appearance?: AppearanceSettings;
  /** Notas de desenvolvimento */
  developer?: DeveloperSettings;
}
