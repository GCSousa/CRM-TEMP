import { getBudgetsWithDetails } from "@/app/actions/budgetActions";
import { ReportsView } from "@/components/reports/reports-view";

export default async function ReportsPage() {
  const budgets = await getBudgetsWithDetails();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Relatórios Gerenciais
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Análise de performance, tempos médios e rentabilidade.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <ReportsView budgets={budgets} />
      </div>
    </main>
  );
}
