
import { getBudgetById } from "@/app/actions/budgetActions";
import { getCompanySettings } from "@/app/actions/settingsActions";
import { ProposalView } from "@/components/budgets/proposal-view";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { notFound } from "next/navigation";
import { FileText, Wrench, Info, CheckCircle2 } from "lucide-react";

export default async function SharedBudgetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const budget = await getBudgetById(id);
  const company = await getCompanySettings();

  if (!budget) {
    notFound();
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tighter text-foreground">
          {budget.title}
        </h1>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase">
            ID: {budget.id}
          </span>
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Cliente: {budget.client.nomeFantasia}
          </span>
        </div>
      </div>

      <Tabs defaultValue="proposal" className="w-full">
        <TabsList className="bg-background border h-12 p-1 rounded-2xl mb-8">
          <TabsTrigger value="proposal" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <FileText size={14} className="mr-2" /> Visualizar Proposta
          </TabsTrigger>
          <TabsTrigger value="details" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Wrench size={14} className="mr-2" /> Detalhes Técnicos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="proposal">
          <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-primary/5">
            <ProposalView budget={budget} company={company} />
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="rounded-[2rem] border-none shadow-xl">
                <CardHeader className="p-8 border-b bg-muted/10">
                  <CardTitle className="text-xl font-black tracking-tight">Composição de Itens</CardTitle>
                  <CardDescription>Lista detalhada de produtos e serviços para conferência.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-muted/30 border-b">
                        <tr className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-left">
                          <th className="p-6">Item</th>
                          <th className="p-6 text-center">Qtd.</th>
                          <th className="p-6 text-right">Especificação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-muted/50">
                        {budget.items.map((item, idx) => (
                          <tr key={idx} className="hover:bg-muted/5 transition-colors">
                            <td className="p-6">
                              <p className="font-black text-sm">{item.description}</p>
                              <span className="text-[9px] font-bold text-primary uppercase">{item.type}</span>
                            </td>
                            <td className="p-6 text-center font-bold text-sm">{item.quantity}</td>
                            <td className="p-6 text-right font-mono text-[10px] text-muted-foreground">
                              {item.ncm ? `NCM: ${item.ncm}` : item.serviceCode ? `Cod: ${item.serviceCode}` : '---'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] border-none shadow-xl">
                <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black tracking-tight">Escopo e Notas</CardTitle>
                </CardHeader>
                <CardContent className="p-8 pt-0 space-y-6">
                  <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 italic text-sm leading-relaxed">
                    {budget.description || "Nenhuma descrição técnica adicional fornecida."}
                  </div>
                  {budget.internalNotes && (
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Notas Internas</h4>
                      <p className="text-sm p-4 bg-yellow-50 rounded-xl border border-yellow-100 text-yellow-800">
                        {budget.internalNotes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="rounded-[2rem] border-none shadow-xl bg-foreground text-background">
                <CardHeader>
                  <CardTitle className="text-sm font-black uppercase tracking-widest opacity-60">Resumo Operacional</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase opacity-40">Status do Projeto</p>
                    <p className="text-lg font-black text-primary">{budget.projectStatus || 'Aguardando'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase opacity-40">Vendedor Responsável</p>
                    <p className="text-sm font-bold">{budget.salesperson?.name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase opacity-40">Previsão de Entrega</p>
                    <p className="text-sm font-bold">{budget.deliveryDate ? new Date(budget.deliveryDate).toLocaleDateString('pt-BR') : 'À combinar'}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="p-6 rounded-3xl border-2 border-dashed border-primary/20 bg-background flex items-start gap-4">
                <Info className="text-primary shrink-0 mt-1" />
                <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                  Para sugerir alterações nestes dados, utilize o canal de comunicação interna ou contate o orçamentista técnico diretamente.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
