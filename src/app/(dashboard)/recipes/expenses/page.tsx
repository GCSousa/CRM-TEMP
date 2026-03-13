import { getExpenses } from "@/app/actions/expenseActions";
import { ExpensesView } from "@/components/expenses/expenses-view";

export default async function ExpensesPage() {
  const expenses = await getExpenses();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Despesas
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie os tipos de despesas padronizadas para seus orçamentos e receitas.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <ExpensesView initialExpenses={expenses} />
      </div>
    </main>
  );
}
