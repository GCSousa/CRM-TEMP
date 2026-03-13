
"use client";

import * as React from "react";
import Link from "next/link";
import type { BudgetStatus, BudgetWithDetails } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, LayoutList, LayoutGrid, FileText, Download, Tag, Search, ArrowUpDown, Share2, Copy } from "lucide-react";
import { UpdateStatusMenu } from "./update-status-menu";
import { BudgetsKanban } from "./budgets-kanban";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BudgetsViewProps {
  initialBudgets: BudgetWithDetails[];
}

const statusMap: Record<BudgetStatus, string> = {
  Pendente: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  Enviado: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  Fechado: "bg-green-500/10 text-green-600 border-green-500/20",
  Perdido: "bg-red-500/10 text-red-600 border-red-500/20",
  Cancelado: "bg-gray-500/10 text-gray-600 border-gray-500/20",
};

export function BudgetsView({ initialBudgets }: BudgetsViewProps) {
  const { toast } = useToast();
  const [viewMode, setViewMode] = React.useState<'table' | 'kanban'>('table');
  const [searchTerm, setSearchTerm] = React.useState("");
  const [sortConfig, setSortConfig] = React.useState<{ key: keyof BudgetWithDetails; direction: 'asc' | 'desc' } | null>(null);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  
  const handleSort = (key: keyof BudgetWithDetails) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleShare = (id: string) => {
    const url = `${window.location.origin}/share/budgets/${id}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link Copiado!",
      description: "O link de visualização externa foi copiado para sua área de transferência.",
    });
  };

  const sortedBudgets = React.useMemo(() => {
    let items = [...initialBudgets];
    if (sortConfig) {
      items.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue !== undefined && bValue !== undefined) {
          if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
          if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return items;
  }, [initialBudgets, sortConfig]);

  const filteredBudgets = sortedBudgets.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.client.nomeFantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const renderBudgetsTable = (budgets: BudgetWithDetails[]) => (
    <div className="overflow-x-auto rounded-xl border border-primary/5 bg-card">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead onClick={() => handleSort('id')} className="cursor-pointer group w-[100px] text-[10px] font-black uppercase tracking-widest px-6">
              <div className="flex items-center gap-1">ID <ArrowUpDown size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" /></div>
            </TableHead>
            <TableHead onClick={() => handleSort('title')} className="cursor-pointer group min-w-[250px] text-[10px] font-black uppercase tracking-widest px-6">
              <div className="flex items-center gap-1">Título & Tags <ArrowUpDown size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" /></div>
            </TableHead>
            <TableHead className="min-w-[180px] text-[10px] font-black uppercase tracking-widest px-6">Cliente</TableHead>
            <TableHead className="text-center text-[10px] font-black uppercase tracking-widest px-6">Status</TableHead>
            <TableHead onClick={() => handleSort('value')} className="cursor-pointer group text-right text-[10px] font-black uppercase tracking-widest px-6">
              <div className="flex items-center justify-end gap-1">Valor <ArrowUpDown size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" /></div>
            </TableHead>
            <TableHead className="text-right w-[120px] px-6"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {budgets.length > 0 ? (
            budgets.map((budget) => (
              <TableRow key={budget.id} className="hover:bg-muted/5 transition-all group">
                <TableCell className="font-mono text-[10px] font-black text-muted-foreground px-6">{budget.id}</TableCell>
                <TableCell className="px-6 py-4">
                    <div className="flex flex-col min-w-0">
                        <span className="truncate font-black text-sm tracking-tight mb-1">{budget.title}</span>
                        <div className="flex flex-wrap gap-1">
                            {budget.tags?.slice(0, 2).map(tag => (
                                <Badge key={tag} variant="outline" className="text-[8px] h-4 uppercase tracking-tighter opacity-60">
                                    <Tag size={6} className="mr-1" /> {tag}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </TableCell>
                <TableCell className="px-6 font-bold text-xs truncate max-w-[180px]">{budget.client.nomeFantasia}</TableCell>
                <TableCell className="text-center px-6">
                  <Badge variant="outline" className={cn("text-[9px] font-black uppercase h-5", statusMap[budget.status])}>{budget.status}</Badge>
                </TableCell>
                <TableCell className="text-right font-black text-sm whitespace-nowrap px-6 text-primary">{formatCurrency(budget.value)}</TableCell>
                <TableCell className="text-right px-6">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button asChild variant="ghost" size="icon" title="Ver Proposta" className="h-8 w-8 rounded-lg shadow-sm bg-background border border-primary/5">
                      <Link href={`/budgets/${budget.id}/proposal`}><FileText className="h-4 w-4" /></Link>
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg shadow-sm bg-background border border-primary/5">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl border-primary/5 shadow-xl">
                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest opacity-40">Compartilhar</DropdownMenuLabel>
                        <DropdownMenuItem className="text-xs font-bold" onClick={() => handleShare(budget.id)}>
                          <Copy size={14} className="mr-2" /> Copiar Link Externo
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="text-xs font-bold">
                          <Link href={`/share/budgets/${budget.id}`} target="_blank">
                            <Share2 size={14} className="mr-2" /> Abrir no Portal
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <UpdateStatusMenu budgetId={budget.id} currentStatus={budget.status} />
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-48 text-center">
                <div className="flex flex-col items-center justify-center text-muted-foreground opacity-40 italic">
                  <Search size={40} className="mb-4" />
                  <p className="font-medium">Nenhum orçamento localizado com estes filtros.</p>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-md group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Buscar por título, cliente ou ID..." 
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                  className="pl-10 h-11 rounded-xl bg-card border-primary/10 shadow-sm" 
                />
            </div>
            <div className="flex items-center bg-muted/30 p-1 rounded-xl border border-primary/5 self-start">
                <Button variant={viewMode === 'table' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewMode('table')} className="h-9 rounded-lg font-bold shadow-sm">
                    <LayoutList className="mr-2 h-4 w-4" /> Tabela
                </Button>
                <Button variant={viewMode === 'kanban' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewMode('kanban')} className="h-9 rounded-lg font-bold">
                    <LayoutGrid className="mr-2 h-4 w-4" /> Kanban
                </Button>
            </div>
        </div>
        <div className="flex gap-3 shrink-0">
            <Button variant="outline" size="lg" className="h-11 rounded-xl px-6 font-bold border-primary/10 hover:bg-primary/5"><Download className="mr-2 h-4 w-4" /> Exportar</Button>
            <Button asChild size="lg" className="h-11 rounded-xl px-8 font-black uppercase tracking-tighter shadow-lg btn-hover-effect">
                <Link href="/budgets/new"><PlusCircle className="mr-2 h-4 w-4" /> Novo Orçamento</Link>
            </Button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <Tabs defaultValue="todos" className="w-full">
          <TabsList className="mb-6 w-full justify-start overflow-x-auto bg-transparent border-b-2 border-muted rounded-none h-auto p-0 gap-8 scrollbar-hide">
            {["todos", "Pendente", "Enviado", "Fechado", "Perdido"].map((tab) => (
              <TabsTrigger key={tab} value={tab} className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-primary rounded-none px-2 pb-4 text-[10px] font-black uppercase tracking-widest transition-all">
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          {["todos", "Pendente", "Enviado", "Fechado", "Perdido"].map((tab) => (
            <TabsContent key={tab} value={tab} className="m-0 outline-none animate-in fade-in slide-in-from-bottom-2 duration-500">
              {renderBudgetsTable(tab === 'todos' ? filteredBudgets : filteredBudgets.filter(b => b.status === tab))}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <BudgetsKanban budgets={filteredBudgets} />
      )}
    </div>
  );
}
