import { z } from "zod";
import { BUDGET_ITEM_TYPES, RECIPE_ITEM_TYPES, USER_ROLES, COMMISSIONABLE_TYPES, TAX_REGIMES, CONTACT_TYPES } from "@/lib/types";

export const budgetItemSchema = z.object({
  id: z.string(),
  type: z.enum(BUDGET_ITEM_TYPES),
  description: z.string().min(3, "A descrição é obrigatória."),
  quantity: z.coerce.number().min(0, "A quantidade não pode ser negativa."),
  unitPrice: z.coerce.number().min(0, "O preço unitário não pode ser negativo."),
  unitCost: z.coerce.number().min(0, "O custo unitário não pode ser negativo."),
  ncm: z.string().optional(),
  cfop: z.string().optional(),
  serviceCode: z.string().optional(),
});

export const taxItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  percentage: z.number(),
});

export const budgetCommissionSchema = z.object({
  id: z.string(),
  name: z.string(),
  percentage: z.number(),
  fixedCost: z.number(),
});

export const createBudgetSchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  description: z.string().optional(),
  internalNotes: z.string().optional(),
  clientId: z.string().min(1, "Selecione um cliente."),
  items: z.array(budgetItemSchema),
  taxes: z.array(taxItemSchema).default([]),
  commissions: z.array(budgetCommissionSchema).default([]),
  paymentTermId: z.string().optional(),
  salespersonId: z.string().min(1, "Selecione o vendedor."),
  estimatorId: z.string().min(1, "Selecione o orçamentista."),
  deliveryDate: z.string().optional(),
  discount: z.coerce.number().min(0).max(100).default(0),
  margin: z.coerce.number().min(0).max(1000).default(0),
  probability: z.coerce.number().min(0).max(100).default(50),
  tags: z.array(z.string()).default([]),
});

export type CreateBudgetSchema = z.infer<typeof createBudgetSchema>;

export const clientSchema = z.object({
  id: z.string().optional(),
  razaoSocial: z.string().min(3, "A razão social é obrigatória."),
  nomeFantasia: z.string().min(3, "O nome fantasia é obrigatório."),
  cpfCnpj: z.string().min(14, "O CPF/CNPJ deve ter no mínimo 14 caracteres.").max(18, "O CPF/CNPJ deve ter no máximo 18 caracteres."),
  inscricaoEstadual: z.string().optional(),
  inscricaoMunicipal: z.string().optional(),
  endereco: z.string().min(10, "O endereço é obrigatório."),
  telefone: z.string().min(10, "O telefone é obrigatório."),
  email: z.string().email("O e-mail é inválido."),
  responsavelNome: z.string().min(3, "O nome do responsável é obrigatório."),
  responsavelCargo: z.string().min(3, "O cargo do responsável é obrigatório."),
  responsavelEmail: z.string().email("O e-mail do responsável é inválido.").optional().or(z.literal('')),
  responsavelTelefone: z.string().optional(),
  areaAtuacao: z.string().min(3, "A área de atuação é obrigatória."),
  vendedorResponsavelId: z.string().min(1, "Selecione o vendedor responsável."),
  representanteVinculadoId: z.string().optional(),
  observacoes: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export type ClientSchema = z.infer<typeof clientSchema>;

export const supplierSchema = z.object({
  id: z.string().optional(),
  razaoSocial: z.string().min(3, "A razão social é obrigatória."),
  nomeFantasia: z.string().min(3, "O nome fantasia é obrigatório."),
  cpfCnpj: z.string().min(14, "O CPF/CNPJ deve ter no mínimo 14 caracteres.").max(18, "O CPF/CNPJ deve ter no máximo 18 caracteres."),
  email: z.string().email("O e-mail é inválido."),
  telefone: z.string().min(10, "O telefone é obrigatório."),
  endereco: z.string().min(10, "O endereço é obrigatório."),
  categoria: z.string().min(2, "A categoria é obrigatória."),
  observacoes: z.string().optional(),
});

export type SupplierSchema = z.infer<typeof supplierSchema>;

export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "O nome é obrigatório."),
  description: z.string().optional(),
  price: z.coerce.number().positive("O preço deve ser positivo."),
  cost: z.coerce.number().positive("O custo deve ser positivo."),
  unit: z.string().optional(),
  deliveryTime: z.string().optional(),
  observations: z.string().optional(),
  ncm: z.string().min(8, "NCM deve ter 8 dígitos.").optional().or(z.literal('')),
  cfop: z.string().min(4, "CFOP deve ter 4 dígitos.").optional().or(z.literal('')),
  lastQuotedDate: z.string().optional(),
});
export type ProductSchema = z.infer<typeof productSchema>;

export const serviceSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "O nome é obrigatório."),
  description: z.string().optional(),
  cost: z.coerce.number().min(0, "O custo não pode ser negativo."),
  unit: z.string().optional(),
  serviceType: z.enum(['padrão', 'derivado']).default('padrão'),
  percentage: z.coerce.number().min(0, "A porcentagem não pode ser negativa.").optional(),
  derivedFromServiceIds: z.array(z.string()).optional(),
  serviceCode: z.string().optional(),
});
export type ServiceSchema = z.infer<typeof serviceSchema>;

export const expenseSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "O nome é obrigatório."),
  description: z.string().optional(),
  cost: z.coerce.number().min(0, "O custo não pode ser negativo."),
  unit: z.string().optional(),
  isDerived: z.boolean().default(false),
  percentage: z.coerce.number().min(0, "A porcentagem não pode ser negativa.").optional(),
});
export type ExpenseSchema = z.infer<typeof expenseSchema>;

export const taxSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "O nome é obrigatório."),
  percentage: z.coerce.number().min(0, "A porcentagem não pode ser negativa."),
});
export type TaxSchema = z.infer<typeof taxSchema>;

export const taxGroupSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "O nome do grupo é obrigatório."),
  taxIds: z.array(z.string()).min(1, "Selecione pelo menos um imposto."),
});
export type TaxGroupSchema = z.infer<typeof taxGroupSchema>;

export const commissionableSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "O nome é obrigatório."),
  type: z.enum(COMMISSIONABLE_TYPES),
  userId: z.string().optional(),
  percentage: z.coerce.number().min(0, "A porcentagem não pode ser negativa."),
  fixedCost: z.coerce.number().min(0, "O custo fixo não pode ser negativo."),
});
export type CommissionableSchema = z.infer<typeof commissionableSchema>;

export const commissionGroupSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "O nome do grupo é obrigatório."),
  commissionableIds: z.array(z.string()).min(1, "Selecione pelo menos um comissionável."),
});
export type CommissionGroupSchema = z.infer<typeof commissionGroupSchema>;

export const paymentInstallmentSchema = z.object({
  days: z.coerce.number().min(0, "O dia não pode ser negativo."),
  percentage: z.coerce.number().min(0, "A porcentagem não pode ser negativa."),
});

export const paymentTermSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "O nome é obrigatório."),
  installments: z.array(paymentInstallmentSchema).min(1, "Adicione pelo menos uma parcela."),
});
export type PaymentTermSchema = z.infer<typeof paymentTermSchema>;

export const recipeItemSchema = z.object({
    id: z.string(),
    itemId: z.string().min(1, "Selecione um item."),
    itemType: z.enum(RECIPE_ITEM_TYPES),
    quantity: z.coerce.number().min(1, "A quantidade deve ser pelo menos 1."),
});

export const recipeSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "O nome da receita é obrigatório."),
  description: z.string().optional(),
  items: z.array(recipeItemSchema).min(1, "A receita deve ter pelo menos um item."),
});
export type RecipeSchema = z.infer<typeof recipeSchema>;

export const userSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "O nome é obrigatório."),
  email: z.string().email("O e-mail é inválido."),
  role: z.enum(USER_ROLES, {
    errorMap: () => ({ message: "Selecione uma função." }),
  }),
  avatarUrl: z.string().url().optional().or(z.literal('')),
});
export type UserSchema = z.infer<typeof userSchema>;

export const contactHistorySchema = z.object({
  id: z.string().optional(),
  clientId: z.string().min(1, "Selecione um cliente."),
  contactedPerson: z.string().min(2, "Informe a pessoa contatada."),
  type: z.enum(CONTACT_TYPES),
  subject: z.string().min(3, "Informe o assunto tratado."),
  contactDate: z.string().min(1, "Data é obrigatória."),
  followUpDate: z.string().optional().nullable().or(z.literal("")),
  isResolved: z.boolean().default(false),
});
export type ContactHistorySchema = z.infer<typeof contactHistorySchema>;

export const companySettingsSchema = z.object({
  razaoSocial: z.string().min(3, "Razão Social obrigatória."),
  cnpj: z.string().min(14, "CNPJ inválido."),
  inscricaoEstadual: z.string().optional(),
  inscricaoMunicipal: z.string().optional(),
  endereco: z.string().min(10, "Endereço completo obrigatório."),
  email: z.string().email("E-mail inválido."),
  telefone: z.string().min(10, "Telefone inválido."),
  regimeTributario: z.enum(TAX_REGIMES),
});

export const appearanceSettingsSchema = z.object({
  companyName: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  logoUrl: z.string().url("URL de logo inválida.").optional().or(z.literal('')),
  primaryColor: z.string().regex(/^\d+ \d+% \d+%\s*$/, "Formato HSL inválido (ex: 25 82% 52%)"),
  borderRadius: z.enum(["0rem", "0.5rem", "0.85rem", "1.5rem"]).default("0.85rem"),
  sidebarBranding: z.enum(["logo", "name", "both"]).default("both"),
  fontFamily: z.enum(["sans", "serif", "mono"]).default("sans"),
});
export type AppearanceSettingsSchema = z.infer<typeof appearanceSettingsSchema>;
