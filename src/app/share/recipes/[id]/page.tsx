
import { getRecipeById } from "@/app/actions/recipeActions";
import { getProducts } from "@/app/actions/productActions";
import { getServices } from "@/app/actions/serviceActions";
import { getExpenses } from "@/app/actions/expenseActions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { notFound } from "next/navigation";
import { Package, Wrench, Wallet, ClipboardCheck } from "lucide-react";

export default async function SharedRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = await getRecipeById(id);
  const products = await getProducts();
  const services = await getServices();
  const expenses = await getExpenses();

  if (!recipe) {
    notFound();
  }

  const getDetailedItem = (ri: any) => {
    if (ri.itemType === 'Produto') return products.find(p => p.id === ri.itemId);
    if (ri.itemType === 'Serviço') return services.find(s => s.id === ri.itemId);
    return expenses.find(e => e.id === ri.itemId);
  };

  const getIcon = (type: string) => {
    if (type === 'Produto') return <Package size={14} className="text-blue-500" />;
    if (type === 'Serviço') return <Wrench size={14} className="text-orange-500" />;
    return <Wallet size={14} className="text-green-500" />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-3xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
          <ClipboardCheck size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">{recipe.name}</h1>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest opacity-60">Template de Composição Técnica</p>
        </div>
      </div>

      <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden">
        <CardHeader className="p-10 border-b bg-muted/10">
          <CardTitle className="text-xl font-black">Detalhamento do Kit</CardTitle>
          <CardDescription className="text-base font-medium">
            {recipe.description || "Este conjunto define os materiais e horas técnicas padrão para este tipo de projeto."}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/30">
                <tr className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">
                  <th className="p-8 text-left">Componente</th>
                  <th className="p-8 text-center">Tipo</th>
                  <th className="p-8 text-right">Qtd. Base</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-muted/50">
                {recipe.items.map((ri) => {
                  const details = getDetailedItem(ri);
                  return (
                    <tr key={ri.id} className="hover:bg-primary/5 transition-all group">
                      <td className="p-8">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-background border border-primary/10 rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                            {getIcon(ri.itemType)}
                          </div>
                          <div>
                            <p className="font-black text-foreground tracking-tight">{details?.name || 'Item não localizado'}</p>
                            <p className="text-[10px] text-muted-foreground font-mono uppercase">{details?.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-8 text-center">
                        <Badge variant="outline" className="text-[9px] font-black uppercase h-5 px-3 border-primary/20 text-primary">
                          {ri.itemType}
                        </Badge>
                      </td>
                      <td className="p-8 text-right">
                        <span className="text-xl font-black text-foreground">{ri.quantity}</span>
                        <span className="ml-2 text-[10px] font-bold text-muted-foreground uppercase">{details?.unit || 'un'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="p-10 rounded-[3rem] bg-foreground text-background shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-10">
          <ClipboardCheck size={120} />
        </div>
        <div className="relative z-10 space-y-4">
          <h3 className="text-lg font-black uppercase tracking-widest text-primary">Notas de Engenharia</h3>
          <p className="text-sm font-medium leading-relaxed max-w-2xl opacity-80">
            Este template é utilizado como base para cálculos de custo industrial. As quantidades representam o consumo médio esperado para execução em condições ideais. Divergências de campo devem ser corrigidas manualmente na criação da OS individual.
          </p>
        </div>
      </div>
    </div>
  );
}
