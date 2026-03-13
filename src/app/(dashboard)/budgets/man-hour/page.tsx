"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { getManHourSettings, updateManHourSettings } from "@/app/actions/settingsActions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

// This is a placeholder for a real authentication/authorization check.
const isAdmin = true;

export default function ManHourPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  // State for the calculator inputs
  const [productiveMen, setProductiveMen] = React.useState(1);
  const [monthlyFixedCost, setMonthlyFixedCost] = React.useState(5000);

  // State for the currently saved cost
  const [savedCost, setSavedCost] = React.useState(0);
  
  // Fetch saved settings on component mount
  React.useEffect(() => {
    getManHourSettings().then(settings => {
      setSavedCost(settings.manHourCost || 0);
      if (settings.productiveMen) {
        setProductiveMen(settings.productiveMen);
      }
      if (settings.monthlyFixedCost) {
        setMonthlyFixedCost(settings.monthlyFixedCost);
      }
    });
  }, []);

  // Derived values for the calculator
  const averageMonthlyHours = productiveMen * 176;
  const calculatedCost = averageMonthlyHours > 0 ? monthlyFixedCost / averageMonthlyHours : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await updateManHourSettings({
        cost: calculatedCost,
        productiveMen,
        monthlyFixedCost
      });
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
        setSavedCost(calculatedCost); // Update the displayed saved cost
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Custo Homem/Hora
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {isAdmin 
            ? "Use a calculadora para determinar o custo e salve-o para usar como referência no sistema."
            : `Custo Homem/Hora de referência atual.`
          }
        </p>
      </div>
      <div className="mt-8 max-w-lg mx-auto">
        {isAdmin ? (
          <form onSubmit={handleSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Calculadora de Custo Homem/Hora</CardTitle>
                <CardDescription>
                  Preencha os campos para calcular o custo e depois salve o valor. O valor salvo atualmente é <span className="font-bold">{formatCurrency(savedCost)}</span>.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <div className="space-y-2">
                      <Label htmlFor="productive-men">Quantidade de Homens Produtivos</Label>
                      <Input
                          id="productive-men"
                          type="number"
                          value={productiveMen}
                          onChange={(e) => setProductiveMen(Number(e.target.value) || 0)}
                      />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="monthly-fixed-cost">Custo Fixo Mensal (R$)</Label>
                      <Input
                          id="monthly-fixed-cost"
                          type="number"
                          value={monthlyFixedCost}
                          onChange={(e) => setMonthlyFixedCost(Number(e.target.value) || 0)}
                      />
                  </div>
                  <div className="space-y-4 pt-4 border-t">
                      <div>
                          <p className="text-sm text-muted-foreground">HH Mês Médio (Produtivos * 176h)</p>
                          <p className="text-lg font-semibold">{averageMonthlyHours.toFixed(2)} horas</p>
                      </div>
                      <div>
                          <p className="text-sm text-muted-foreground">Custo Homem/Hora Calculado</p>
                          <p className="text-2xl font-bold text-primary">{formatCurrency(calculatedCost)}</p>
                      </div>
                  </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                  <Button type="submit" disabled={isPending}>
                  {isPending ? "Salvando..." : `Salvar Custo (${formatCurrency(calculatedCost)})`}
                  </Button>
              </CardFooter>
            </Card>
          </form>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Custo Homem/Hora Atual</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {formatCurrency(savedCost)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Este é o valor de referência para o custo de serviços. Apenas administradores podem alterá-lo.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
