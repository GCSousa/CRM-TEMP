import { getClients } from "@/app/actions/clientActions";
import { getUsers } from "@/app/actions/userActions";
import { getRecipes } from "@/app/actions/recipeActions";
import { getProducts } from "@/app/actions/productActions";
import { getServices } from "@/app/actions/serviceActions";
import { getExpenses } from "@/app/actions/expenseActions";
import { getCommissionables, getCommissionGroups } from "@/app/actions/commissionActions";
import { getTaxes, getTaxGroups } from "@/app/actions/taxActions";
import { getPaymentTerms } from "@/app/actions/paymentTermActions";
import { getDiscountSettings, getMarginSettings } from "@/app/actions/settingsActions";
import { CreateBudgetStepper } from "@/components/budgets/create-budget-stepper";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function NewBudgetPage() {
  const user = await getCurrentUser();
  const clients = await getClients();
  const users = await getUsers();
  const recipes = await getRecipes();
  const products = await getProducts();
  const services = await getServices();
  const expenses = await getExpenses();
  const commissionables = await getCommissionables();
  const commissionGroups = await getCommissionGroups();
  const taxes = await getTaxes();
  const taxGroups = await getTaxGroups();
  const paymentTerms = await getPaymentTerms();
  const defaultDiscount = await getDiscountSettings();
  const defaultMargin = await getMarginSettings();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Novo Orçamento
                </h1>
                <p className="mt-2 text-lg text-muted-foreground">
                Siga os passos para criar um novo orçamento.
                </p>
            </div>
            <Button asChild variant="outline" size="sm">
                <Link href="/budgets">
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Voltar para Orçamentos
                </Link>
            </Button>
        </div>
        <CreateBudgetStepper 
          userRole={user?.role || 'usuario_padrao'}
          clients={clients} 
          users={users} 
          recipes={recipes}
          products={products}
          services={services}
          expenses={expenses}
          commissionables={commissionables}
          commissionGroups={commissionGroups}
          taxes={taxes}
          taxGroups={taxGroups}
          paymentTerms={paymentTerms}
          defaultDiscount={defaultDiscount}
          defaultMargin={defaultMargin}
        />
      </div>
    </main>
  );
}
