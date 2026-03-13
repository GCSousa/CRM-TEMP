import { getRecipes } from "@/app/actions/recipeActions";
import { getProducts } from "@/app/actions/productActions";
import { getServices } from "@/app/actions/serviceActions";
import { getExpenses } from "@/app/actions/expenseActions";
import { RecipesView } from "@/components/recipes/recipes-view";

export default async function RecipesPage() {
  const recipes = await getRecipes();
  const products = await getProducts();
  const services = await getServices();
  const expenses = await getExpenses();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Receitas
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie suas receitas e composições de produtos, serviços e despesas.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <RecipesView 
          initialRecipes={recipes} 
          products={products}
          services={services}
          expenses={expenses}
        />
      </div>
    </main>
  );
}
