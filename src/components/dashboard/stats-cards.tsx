"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { BudgetWithDetails, Client } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign, TrendingUp, Percent, Briefcase, Target, Zap, Wallet, BarChart3 } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

interface StatsCardsProps {
  budgets: BudgetWithDetails[];
  clients: Client[];
}

export function StatsCards({ budgets, clients }: StatsCardsProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Cálculos de Forecast e Vendas
  const closedBudgets = budgets.filter((b) => b.status === "Fechado");
  const totalRevenue = closedBudgets.reduce((sum, b) => sum + b.value, 0);
  
  const totalCost = closedBudgets.reduce((sum, b) => sum + b.cost, 0);
  const totalMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0;

  const pipeline = budgets.filter(b => b.status === 'Pendente' || b.status === 'Enviado');
  const pipelineValue = pipeline.reduce((sum, b) => sum + b.value, 0);
  
  // Forecast Ponderado (Probabilidade * Valor)
  const weightedForecast = pipeline.reduce((sum, b) => sum + (b.value * (b.probability || 50) / 100), 0);

  const averageTicket = closedBudgets.length > 0 ? (totalRevenue / closedBudgets.length) : 0;

  const sentOrClosedCount = budgets.filter(b => ['Enviado', 'Fechado', 'Perdido'].includes(b.status)).length;
  const conversionRate = sentOrClosedCount > 0 ? (closedBudgets.length / sentOrClosedCount) * 100 : 0;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", notation: 'compact' }).format(value);

  const kpis = [
    { label: "Forecast Real", value: formatCurrency(weightedForecast), sub: "Previsão Ponderada", icon: Zap, color: "text-primary", bg: "bg-primary/10" },
    { label: "Faturamento Bruto", value: formatCurrency(totalRevenue), sub: `${closedBudgets.length} fechamentos`, icon: DollarSign, color: "text-green-600", bg: "bg-green-500/10" },
    { label: "Pipeline Total", value: formatCurrency(pipelineValue), sub: `${pipeline.length} em negociação`, icon: Briefcase, color: "text-blue-600", bg: "bg-blue-500/10" },
    { label: "Margem Média", value: `${totalMargin.toFixed(1)}%`, sub: "Rentabilidade Real", icon: Percent, color: totalMargin >= 20 ? "text-orange-600" : "text-destructive", bg: "bg-orange-500/10" },
    { label: "Conversão", value: `${conversionRate.toFixed(1)}%`, sub: "Eficiência Funil", icon: Target, color: "text-purple-600", bg: "bg-purple-500/10" },
    { label: "Ticket Médio", value: formatCurrency(averageTicket), sub: "Valor por OS", icon: TrendingUp, color: "text-cyan-600", bg: "bg-cyan-500/10" },
  ];

  if (!mounted) return null;

  return (
    <>
      <div className="block xl:hidden w-full">
        <Carousel className="w-full" opts={{ dragFree: true }}>
          <CarouselContent className="-ml-4">
            {kpis.map((kpi, idx) => (
              <CarouselItem key={idx} className="pl-4 basis-[80%] sm:basis-[40%]">
                <Card className="border-none shadow-xl h-full bg-card group hover:scale-[1.02] transition-transform duration-300">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">{kpi.label}</CardTitle>
                    <div className={cn("p-2.5 rounded-2xl shadow-inner group-hover:rotate-12 transition-transform", kpi.bg)}>
                        <kpi.icon className={cn("h-5 w-5", kpi.color)} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black tracking-tighter">{kpi.value}</div>
                    <p className="text-[10px] text-muted-foreground font-black mt-2 uppercase opacity-40">{kpi.sub}</p>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>

      <div className="hidden xl:grid gap-6 grid-cols-6">
        {kpis.map((kpi, idx) => (
          <Card key={idx} className="border-none shadow-xl hover:shadow-2xl transition-all duration-500 bg-card group hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">{kpi.label}</CardTitle>
              <div className={cn("p-2.5 rounded-2xl shadow-inner group-hover:rotate-12 transition-transform", kpi.bg)}>
                  <kpi.icon className={cn("h-5 w-5", kpi.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black tracking-tighter">{kpi.value}</div>
              <div className="flex items-center gap-1.5 mt-2">
                <p className="text-[10px] text-muted-foreground font-black uppercase opacity-40">{kpi.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
