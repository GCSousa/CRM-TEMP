"use client";

import * as React from "react";
import type { BudgetWithDetails } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Timer, TrendingUp, BarChart3, Users, DollarSign } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip, Legend } from "recharts";

interface ReportsViewProps {
  budgets: BudgetWithDetails[];
}

export function ReportsView({ budgets }: ReportsViewProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  // Métrica: Tempo Médio de Envio (Criado -> Enviado)
  const averageTimeToSent = React.useMemo(() => {
    const sentBudgets = budgets.filter(b => b.sentDate);
    if (sentBudgets.length === 0) return 0;
    
    const totalDays = sentBudgets.reduce((sum, b) => {
      const created = new Date(b.createdAt);
      const sent = new Date(b.sentDate!);
      return sum + (sent.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
    }, 0);
    
    return (totalDays / sentBudgets.length).toFixed(1);
  }, [budgets]);

  // Métrica: Tempo Médio de Fechamento (Enviado -> Fechado)
  const averageTimeToClose = React.useMemo(() => {
    const closedBudgets = budgets.filter(b => b.closedDate && b.sentDate);
    if (closedBudgets.length === 0) return 0;
    
    const totalDays = closedBudgets.reduce((sum, b) => {
      const sent = new Date(b.sentDate!);
      const closed = new Date(b.closedDate!);
      return sum + (closed.getTime() - sent.getTime()) / (1000 * 60 * 60 * 24);
    }, 0);
    
    return (totalDays / closedBudgets.length).toFixed(1);
  }, [budgets]);

  // Dados para Gráfico de Vendas por Vendedor
  const salesBySeller = React.useMemo(() => {
    const sellersMap: Record<string, { name: string, total: number }> = {};
    budgets.filter(b => b.status === 'Fechado').forEach(b => {
      const name = b.salesperson?.name || 'N/A';
      if (!sellersMap[name]) sellersMap[name] = { name, total: 0 };
      sellersMap[name].total += b.value;
    });
    return Object.values(sellersMap).sort((a, b) => b.total - a.total);
  }, [budgets]);

  return (
    <div className="space-y-8">
      {/* KPIs de Tempo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
              <Timer size={14} className="text-blue-500" /> Tempo p/ Envio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageTimeToSent} dias</div>
            <p className="text-[10px] text-muted-foreground mt-1">Média entre abertura e envio</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
              <TrendingUp size={14} className="text-green-500" /> Tempo p/ Fechamento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageTimeToClose} dias</div>
            <p className="text-[10px] text-muted-foreground mt-1">Média entre envio e aceite</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="sales">
        <TabsList className="mb-4">
          <TabsTrigger value="sales">Vendas por Período</TabsTrigger>
          <TabsTrigger value="sellers">Ranking Vendedores</TabsTrigger>
        </TabsList>

        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle>Performance Comercial</CardTitle>
              <CardDescription>Volume de vendas acumulado por vendedor.</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesBySeller} layout="vertical" margin={{ left: 40, right: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={100} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    formatter={(val: number) => formatCurrency(val)}
                    cursor={{ fill: 'transparent' }}
                  />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sellers">
           <Card>
            <CardHeader>
              <CardTitle>Detalhamento por Vendedor</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {salesBySeller.map(s => (
                  <div key={s.name} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold">{s.name}</p>
                        <p className="text-xs text-muted-foreground">Vendedor Responsável</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-primary">{formatCurrency(s.total)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
