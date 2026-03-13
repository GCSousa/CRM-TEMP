import { getBudgetsWithDetails } from "@/app/actions/budgetActions";
import { BillingView } from "@/components/billing/billing-view";

export default async function BillingPage() {
  const budgets = await getBudgetsWithDetails();
  
  // Apenas orçamentos fechados são relevantes para cobrança
  const closedBudgets = budgets.filter(b => b.status === 'Fechado');

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Cobranças e Faturamento
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie o faturamento dos orçamentos fechados e solicite a emissão de Notas Fiscais.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <BillingView budgets={closedBudgets} />
      </div>
    </main>
  );
}
