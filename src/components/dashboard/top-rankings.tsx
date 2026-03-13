"use client";

import * as React from "react";
import type { BudgetWithDetails, Client, User } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Trophy, Medal, Target, Users as UsersIcon } from "lucide-react";

interface TopRankingsProps {
  budgets: BudgetWithDetails[];
  clients: Client[];
  users: User[];
}

export function TopRankings({ budgets, clients, users }: TopRankingsProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const closedBudgets = budgets.filter(b => b.status === 'Fechado');

  const topClients = React.useMemo(() => {
    return clients.map(client => {
      const totalSales = closedBudgets
        .filter(b => b.clientId === client.id)
        .reduce((sum, b) => sum + b.value, 0);
      const salesCount = closedBudgets.filter(b => b.clientId === client.id).length;
      return { ...client, totalSales, salesCount };
    })
    .filter(c => c.totalSales > 0)
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);
  }, [clients, closedBudgets]);

  const topSellers = React.useMemo(() => {
    return users.map(user => {
      const totalSales = closedBudgets
        .filter(b => b.salespersonId === user.id)
        .reduce((sum, b) => sum + b.value, 0);
      const countSales = closedBudgets.filter(b => b.salespersonId === user.id).length;
      return { ...user, totalSales, countSales };
    })
    .filter(u => u.totalSales > 0)
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);
  }, [users, closedBudgets]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", notation: 'compact' }).format(value);

  const getInitials = (name: string) => name.substring(0, 2).toUpperCase();

  if (!mounted) return null;

  return (
    <Card className="border-none shadow-xl bg-card overflow-hidden">
      <CardHeader className="bg-muted/30 pb-6">
        <div className="flex items-center justify-between">
            <div className="space-y-1">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Top Performance</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase opacity-60">Ranking do Período</CardDescription>
            </div>
            <Trophy size={24} className="text-primary opacity-20" />
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <Tabs defaultValue="sellers">
          <TabsList className="grid w-full grid-cols-2 mb-8 h-11 p-1.5 bg-muted/50 rounded-2xl">
            <TabsTrigger value="sellers" className="text-[10px] font-black uppercase tracking-widest rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg">Vendedores</TabsTrigger>
            <TabsTrigger value="clients" className="text-[10px] font-black uppercase tracking-widest rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg">Clientes</TabsTrigger>
          </TabsList>
          
          <TabsContent value="clients" className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            {topClients.map((client, i) => (
              <div key={client.id} className="flex items-center justify-between gap-4 group">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={cn(
                      "w-8 h-8 flex items-center justify-center rounded-xl font-black text-[10px] shrink-0 border transition-all",
                      i === 0 ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" : "bg-primary/5 text-primary border-primary/10"
                  )}>
                    {i === 0 ? <Medal size={14} /> : i + 1}
                  </div>
                  <div className="flex flex-col min-w-0 space-y-1">
                    <p className="text-sm font-black leading-none truncate group-hover:text-primary transition-colors">{client.nomeFantasia}</p>
                    <div className="flex items-center gap-2">
                        <UsersIcon size={10} className="text-muted-foreground opacity-40" />
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                            {client.salesCount} fechamentos
                        </p>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-black text-foreground tracking-tighter">{formatCurrency(client.totalSales)}</p>
                </div>
              </div>
            ))}
            {topClients.length === 0 && <p className="text-center py-10 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 italic">Sem vendas registradas.</p>}
          </TabsContent>

          <TabsContent value="sellers" className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
            {topSellers.map((user, i) => (
              <div key={user.id} className="flex items-center justify-between gap-4 group">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative">
                    <Avatar className="h-10 w-10 shrink-0 border-2 border-background shadow-lg ring-2 ring-primary/5 group-hover:ring-primary/20 transition-all">
                        <AvatarFallback className="text-[10px] font-black bg-primary/5 text-primary">{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className={cn(
                        "absolute -top-1 -left-1 w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-black border-2 border-background shadow-md",
                        i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}>
                        {i + 1}
                    </div>
                  </div>
                  <div className="flex flex-col min-w-0 space-y-1">
                    <p className="text-sm font-black leading-none truncate group-hover:text-primary transition-colors">{user.name}</p>
                    <div className="flex items-center gap-2">
                        <Target size={10} className="text-primary opacity-40" />
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                            {user.countSales} vendas
                        </p>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-black text-foreground tracking-tighter">{formatCurrency(user.totalSales)}</p>
                </div>
              </div>
            ))}
            {topSellers.length === 0 && <p className="text-center py-10 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 italic">Sem performance ativa.</p>}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
