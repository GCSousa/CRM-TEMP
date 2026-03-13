"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { BudgetWithDetails } from "@/lib/types"
import { format, parseISO, startOfMonth, eachMonthOfInterval, subMonths } from "date-fns"
import { ptBR } from "date-fns/locale"

interface RevenueGrowthChartProps {
  budgets: BudgetWithDetails[];
  period: string;
}

const chartConfig = {
  revenue: { label: "Faturamento Bruto", color: "hsl(25 82% 52%)" },
  cost: { label: "Custo Industrial", color: "hsl(var(--muted-foreground))" }
} satisfies import("@/components/ui/chart").ChartConfig

export function RevenueGrowthChart({ budgets, period }: RevenueGrowthChartProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = React.useMemo(() => {
    const now = new Date();
    const monthsToShow = period === 'all' ? 12 : period === '90d' ? 4 : 6;
    
    const interval = eachMonthOfInterval({
      start: startOfMonth(subMonths(now, monthsToShow - 1)),
      end: startOfMonth(now)
    });

    return interval.map(monthDate => {
      const monthStr = format(monthDate, 'MMM/yy', { locale: ptBR });
      
      const monthBudgets = budgets.filter(b => {
        if (b.status !== 'Fechado' || !b.closedDate) return false;
        const closed = parseISO(b.closedDate);
        return closed.getMonth() === monthDate.getMonth() && closed.getFullYear() === monthDate.getFullYear();
      });

      const revenue = monthBudgets.reduce((sum, b) => sum + b.value, 0);
      const cost = monthBudgets.reduce((sum, b) => sum + b.cost, 0);

      return {
        month: monthStr,
        revenue,
        cost
      };
    });
  }, [budgets, period]);

  const formatBRL = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(val);

  if (!mounted) return <div className="h-[350px] bg-muted/10 animate-pulse rounded-2xl" />;

  return (
    <Card className="border-none shadow-sm bg-card overflow-hidden">
      <CardHeader>
        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Evolução de Margem e Faturamento</CardTitle>
        <CardDescription className="text-xs">Faturamento vs Custo Industrial (Orçamentos Fechados).</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ left: -20, right: 10 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(25 82% 52%)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(25 82% 52%)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
              <XAxis 
                dataKey="month" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                fontWeight="bold"
                className="uppercase"
              />
              <YAxis 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(v) => formatBRL(v)}
              />
              <ChartTooltip
                content={<ChartTooltipContent 
                  formatter={(val, name) => (
                    <div className="flex justify-between gap-4 w-full">
                      <span className="text-xs font-medium">{name === 'revenue' ? 'Faturamento' : 'Custo'}:</span>
                      <span className="font-black text-xs">R$ {Number(val).toLocaleString('pt-BR')}</span>
                    </div>
                  )}
                />}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="hsl(25 82% 52%)" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
              <Area 
                type="monotone" 
                dataKey="cost" 
                stroke="hsl(var(--muted-foreground))" 
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="transparent" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
