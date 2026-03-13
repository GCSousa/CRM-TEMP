"use client"

import * as React from "react"
import type { BudgetWithDetails } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Cell, Legend } from "recharts";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface BudgetsChartProps {
  budgets: BudgetWithDetails[];
}

const chartConfig = {
  count: { label: "Qtd. Propostas", color: "hsl(var(--primary))" },
  value: { label: "Valor Total (R$)", color: "hsl(var(--primary))" },
  pendente: { label: "Pendente", color: "hsl(25 82% 52%)" },
  enviado: { label: "Enviado", color: "hsl(221 83% 53%)" },
  fechado: { label: "Fechado", color: "hsl(142 76% 36%)" },
  perdido: { label: "Perdido", color: "hsl(0 84% 60%)" }
} satisfies import("@/components/ui/chart").ChartConfig

export function BudgetsChart({ budgets }: BudgetsChartProps) {
  const [metric, setMetric] = React.useState<'count' | 'value'>('count');
  const [mounted, setMounted] = React.useState(false);
  
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const formatBRL = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  const statusOrder = ['Pendente', 'Enviado', 'Fechado', 'Perdido'];
  
  const dataByStatus = statusOrder.map(status => {
    const group = budgets.filter(b => b.status === status);
    return {
      status,
      count: group.length,
      value: group.reduce((sum, b) => sum + b.value, 0),
      fill: status === 'Pendente' ? 'var(--color-pendente)' :
            status === 'Enviado' ? 'var(--color-enviado)' :
            status === 'Fechado' ? 'var(--color-fechado)' :
            'var(--color-perdido)'
    };
  });

  if (!mounted) return <div className="h-[300px] bg-muted/10 animate-pulse rounded-2xl" />;

  return (
    <Card className="h-full border-none shadow-sm bg-card overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-8">
        <div>
          <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Status do Pipeline</CardTitle>
          <CardDescription className="text-xs">Distribuição de carga comercial no período.</CardDescription>
        </div>
        <Tabs value={metric} onValueChange={(v) => setMetric(v as any)} className="bg-muted/50 p-1 rounded-xl">
          <TabsList className="h-8">
            <TabsTrigger value="count" className="text-[10px] font-bold uppercase px-3">Qtd</TabsTrigger>
            <TabsTrigger value="value" className="text-[10px] font-bold uppercase px-3">Valor</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dataByStatus} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground))" opacity={0.1} />
              <XAxis 
                dataKey="status" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                fontWeight="900"
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(v) => metric === 'value' ? `R$${v/1000}k` : v}
              />
              <ChartTooltip
                cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }}
                content={<ChartTooltipContent 
                  formatter={(val, name, entry) => (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.payload.fill }} />
                      <span className="font-bold">{metric === 'value' ? formatBRL(Number(val)) : val}</span>
                    </div>
                  )}
                />}
              />
              <Bar dataKey={metric} radius={[10, 10, 0, 0]} barSize={60}>
                {dataByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
