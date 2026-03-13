"use client";

import * as React from "react";
import { StatsCards } from "./stats-cards";
import { BudgetsChart } from "./budgets-chart";
import { RevenueGrowthChart } from "./revenue-growth-chart";
import { TopRankings } from "./top-rankings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { CalendarDays, TrendingUp, AlertCircle, ArrowUpRight, Zap } from "lucide-react";
import type { BudgetWithDetails, Client, User } from "@/lib/types";
import { subDays, startOfDay, endOfDay, isWithinInterval } from "date-fns";

/**
 * @fileoverview Cockpit central de inteligência comercial.
 * Reorganizado para responsividade total (Mobile, Tablet, Desktop) e alinhamento preciso.
 */

interface DashboardClientViewProps {
  budgets: BudgetWithDetails[];
  clients: Client[];
  users: User[];
}

type Period = 'today' | '7d' | '30d' | '90d' | 'all';

export function DashboardClientView({ budgets, clients, users }: DashboardClientViewProps) {
  const [period, setPeriod] = React.useState<Period>('30d');
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const filteredBudgets = React.useMemo(() => {
    if (period === 'all') return budgets;

    const now = new Date();
    let start: Date;

    switch (period) {
      case 'today':
        start = startOfDay(now);
        break;
      case '7d':
        start = startOfDay(subDays(now, 7));
        break;
      case '30d':
        start = startOfDay(subDays(now, 30));
        break;
      case '90d':
        start = startOfDay(subDays(now, 90));
        break;
      default:
        return budgets;
    }

    const interval = { start, end: endOfDay(now) };
    return budgets.filter(b => isWithinInterval(new Date(b.createdAt), interval));
  }, [budgets, period]);

  const criticalActions = React.useMemo(() => {
    return budgets
      .filter(b => b.status === 'Pendente' && new Date(b.createdAt) < subDays(new Date(), 5))
      .slice(0, 4); // Aumentado para 4 para preencher melhor o grid
  }, [budgets]);

  if (!mounted) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-muted-foreground animate-pulse">
      <Zap className="h-12 w-12 text-primary/40" />
      <p className="font-black uppercase text-[10px] tracking-[0.3em]">Carregando Cockpit...</p>
    </div>
  );

  return (
    <div className="space-y-6 sm:space-y-8 max-w-screen-2xl mx-auto pb-10 sm:pb-20">
      {/* Cabeçalho de Controle */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 sm:p-6 rounded-3xl sm:rounded-[2rem] bg-card border border-primary/5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 sm:p-10 opacity-5 pointer-events-none">
            <Zap size={120} className="text-primary" />
        </div>
        
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <TrendingUp size={24} className="sm:size-7" />
          </div>
          <div className="space-y-0.5 sm:space-y-1">
            <h2 className="text-xl sm:text-2xl font-black tracking-tighter text-foreground">Cockpit de Vendas</h2>
            <p className="text-[9px] sm:text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] opacity-60">Análise de Performance</p>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-muted/30 rounded-xl border border-primary/5 w-full md:w-auto">
            <CalendarDays size={14} className="text-primary shrink-0" />
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground hidden sm:inline">Exibição:</span>
            <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
                <SelectTrigger className="w-full md:w-[140px] h-7 border-none bg-transparent font-black text-[10px] sm:text-xs focus:ring-0">
                <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="today" className="font-bold">Hoje</SelectItem>
                <SelectItem value="7d" className="font-bold">7 dias</SelectItem>
                <SelectItem value="30d" className="font-bold">30 dias</SelectItem>
                <SelectItem value="90d" className="font-bold">90 dias</SelectItem>
                <SelectItem value="all" className="font-bold">Geral</SelectItem>
                </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* KPI Cards (Responsividade interna via Carousel no mobile) */}
      <StatsCards budgets={filteredBudgets} clients={clients} />

      {/* Grid Principal - 12 colunas no desktop, 1 no mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        
        {/* Lado Esquerdo: Gráficos (8 colunas no desktop) */}
        <div className="lg:col-span-8 space-y-6 sm:space-y-8 flex flex-col h-full">
          <div className="flex-1">
            <RevenueGrowthChart budgets={budgets} period={period} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 flex-1">
            <BudgetsChart budgets={filteredBudgets} />
            
            {/* Feed de Ações Críticas - Alinhado no grid */}
            <Card className="border-none shadow-sm bg-card overflow-hidden flex flex-col h-full">
                <CardHeader className="bg-muted/20 pb-4">
                    <div className="flex items-center gap-2 text-orange-600">
                        <AlertCircle size={18} />
                        <CardTitle className="text-sm font-black uppercase tracking-widest">Alertas de Atenção</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-3 flex-1">
                    {criticalActions.length > 0 ? criticalActions.map(b => (
                        <div key={b.id} className="p-3 rounded-xl border border-orange-500/10 bg-orange-500/5 flex items-center justify-between group hover:bg-orange-500/10 transition-colors">
                            <div className="space-y-0.5 min-w-0">
                                <p className="text-[11px] font-black text-foreground truncate">{b.title}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">Parado há {Math.floor((new Date().getTime() - new Date(b.createdAt).getTime()) / (1000 * 60 * 60 * 24))} dias</p>
                            </div>
                            <button className="h-7 w-7 rounded-lg bg-background border border-primary/10 flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform shrink-0">
                                <ArrowUpRight size={12} />
                            </button>
                        </div>
                    )) : (
                        <div className="h-full flex flex-col items-center justify-center opacity-40 italic">
                            <p className="text-[10px] font-bold uppercase tracking-widest">Nenhuma ação crítica pendente.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
          </div>
        </div>

        {/* Lado Direito: Rankings (4 colunas no desktop) */}
        <div className="lg:col-span-4 flex flex-col h-full gap-6 sm:gap-8">
          <div className="flex-1">
            <TopRankings budgets={filteredBudgets} clients={clients} users={users} />
          </div>
          
          {/* Card de Meta/Status - Alinhado na parte de baixo */}
          <Card className="border-none shadow-2xl bg-foreground text-background overflow-hidden relative group shrink-0">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <TrendingUp size={100} className="text-primary" />
            </div>
            <CardContent className="p-6 sm:p-8 relative z-10 space-y-6">
              <div className="space-y-2">
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary">Objetivo Comercial</p>
                <h3 className="text-xl font-black tracking-tighter">Status da Meta Mensal</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                    <div className="space-y-1">
                        <p className="text-[9px] font-black uppercase opacity-40">Progresso Atual</p>
                        <p className="text-2xl font-black tracking-tighter text-white">65%</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[9px] font-black uppercase opacity-40">Target</p>
                        <p className="text-xs font-bold opacity-80">R$ 500.000,00</p>
                    </div>
                </div>
                <div className="h-2 w-full bg-background/10 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[65%] shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
                </div>
                <p className="text-[10px] font-medium leading-relaxed opacity-60 italic">
                  Faltam R$ 175.000,00 para atingir a meta de faturamento bruto do período.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
