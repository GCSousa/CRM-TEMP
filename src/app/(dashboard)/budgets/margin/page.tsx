"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { getMarginSettings, updateMarginSettings } from "@/app/actions/settingsActions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, AlertCircle } from "lucide-react";

/**
 * @fileoverview Página de Configuração de Margem Alvo.
 * Define a meta de lucratividade para os orçamentos do sistema.
 */

export default function MarginPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [margin, setMargin] = React.useState(20);

  React.useEffect(() => {
    getMarginSettings().then(setMargin);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await updateMarginSettings(margin);
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Margem de Lucro Alvo
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Configure a rentabilidade mínima desejada para os projetos da sua empresa.
        </p>
      </div>
      
      <div className="mt-8 max-w-lg mx-auto">
        <form onSubmit={handleSubmit}>
          <Card className="border-primary/10 shadow-xl">
            <CardHeader className="bg-muted/30">
              <div className="flex items-center gap-3 text-primary mb-1">
                <Target size={24} className="stroke-[2.5px]" />
                <CardTitle>Meta de Rentabilidade</CardTitle>
              </div>
              <CardDescription>
                Este valor servirá como indicador de saúde financeira durante a elaboração de novos orçamentos técnicos.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="margin">Porcentagem de Margem Alvo (%)</Label>
                <div className="relative">
                  <Input
                    id="margin"
                    type="number"
                    step="0.1"
                    min="-100"
                    max="1000"
                    value={margin}
                    onChange={(e) => setMargin(Number(e.target.value) || 0)}
                    className="pr-10 h-12 text-lg font-black"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-black">
                    %
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 space-y-3">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <TrendingUp size={16} /> Como funciona?
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  O sistema comparará a margem real de cada orçamento (Venda - Custos - Impostos - Comissões) com este valor alvo. 
                  Projetos com margem inferior à meta serão sinalizados para revisão da diretoria.
                </p>
              </div>

              <div className="flex items-start gap-2 p-3 bg-orange-500/5 border border-orange-500/10 rounded-lg">
                <AlertCircle size={14} className="text-orange-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-orange-700 leading-tight">
                  Alterar este valor não afeta orçamentos já fechados, servindo apenas como referência para novas propostas.
                </p>
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4 bg-muted/10">
              <Button type="submit" size="lg" className="w-full font-bold shadow-lg" disabled={isPending}>
                {isPending ? "Salvando..." : "Salvar Margem Alvo"}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>
    </main>
  );
}
