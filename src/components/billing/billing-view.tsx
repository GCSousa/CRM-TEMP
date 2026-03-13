"use client";

import * as React from "react";
import type { BudgetWithDetails, BillingStatus, ProjectStatus } from "@/lib/types";
import { PROJECT_STATUSES } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, CheckCircle2, Clock, AlertTriangle, Send, ChevronDown, ChevronUp, Calendar, Info, ShieldCheck, PlayCircle, Paperclip, ExternalLink, ReceiptText, Building2, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { updateBillingStatus, updateProjectStatus } from "@/app/actions/budgetActions";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/**
 * @fileoverview Visualização de Cobranças e Faturamento.
 * Painel de controle para o setor financeiro gerenciar emissões de Notas Fiscais e Cronograma de Recebimento.
 */

interface BillingViewProps {
  budgets: BudgetWithDetails[];
}

const billingStatusMap: Record<BillingStatus, { label: string; class: string; icon: any }> = {
  'A faturar': { label: "Pendente", class: "bg-blue-500/5 text-blue-600 border-blue-500/20", icon: Clock },
  'Liberado': { label: "Em Fila", class: "bg-yellow-500/5 text-yellow-600 border-yellow-500/20", icon: Send },
  'Faturado': { label: "Emitida", class: "bg-green-500/5 text-green-600 border-green-500/20", icon: CheckCircle2 },
  'Atrasado': { label: "Inadimplente", class: "bg-red-500/5 text-red-600 border-red-500/20", icon: AlertTriangle },
};

const projectStatusMap: Record<ProjectStatus, { label: string; class: string }> = {
  'Não iniciado': { label: 'Aguardando', class: 'bg-muted text-muted-foreground' },
  'Em andamento': { label: 'Execução', class: 'bg-blue-500/10 text-blue-600' },
  'Concluído': { label: 'Entregue', class: 'bg-green-500/10 text-green-600' },
  'Em espera': { label: 'Pausado', class: 'bg-orange-500/10 text-orange-600' },
  'Cancelado': { label: 'Cancelado', class: 'bg-red-500/10 text-red-600' },
};

export function BillingView({ budgets }: BillingViewProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [expandedBudgets, setExpandedBudgets] = React.useState<Record<string, boolean>>({});

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Intl.DateTimeFormat("pt-BR", {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(dateString));
  };

  const calculateDueDate = (closedDate: string | undefined, days: number) => {
    if (!closedDate) return undefined;
    const date = new Date(closedDate);
    date.setDate(date.getDate() + days);
    return date.toISOString();
  };

  const handleRequestInvoice = (budgetId: string) => {
    startTransition(async () => {
      const result = await updateBillingStatus(budgetId, 'Liberado');
      if (result.success) {
        toast({ title: "Emissão Solicitada", description: "O pedido de Nota Fiscal foi encaminhado para a fila de processamento." });
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  const handleUpdateProjectStatus = (budgetId: string, status: ProjectStatus) => {
    startTransition(async () => {
      const result = await updateProjectStatus(budgetId, status);
      if (result.success) {
        toast({ title: "Fluxo Atualizado", description: "O status da execução técnica foi alterado." });
      }
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedBudgets(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const renderTable = (items: BudgetWithDetails[]) => (
    <div className="overflow-x-auto rounded-xl border border-primary/5 shadow-sm bg-card">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">OS / Orçamento</TableHead>
            <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cliente Final</TableHead>
            <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Status Obra</TableHead>
            <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Valor Líquido</TableHead>
            <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Situação Fiscal</TableHead>
            <TableHead className="text-right px-6 w-[150px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length > 0 ? (
            items.map((budget) => {
              const status = budget.billingStatus || 'A faturar';
              const config = billingStatusMap[status];
              const StatusIcon = config.icon;
              const isExpanded = expandedBudgets[budget.id];
              const hasInstallments = budget.paymentTerm && budget.paymentTerm.installments.length > 0;

              return (
                <React.Fragment key={budget.id}>
                  <TableRow className={cn("hover:bg-muted/5 cursor-pointer group transition-all", isExpanded && "bg-primary/5")} onClick={() => toggleExpand(budget.id)}>
                    <TableCell className="px-4">
                      {isExpanded ? <ChevronUp size={16} className="text-primary animate-in fade-in" /> : <ChevronDown size={16} className="text-muted-foreground opacity-40 group-hover:opacity-100" />}
                    </TableCell>
                    <TableCell className="px-6 font-mono font-black text-[10px] text-primary tracking-tighter">{budget.os}</TableCell>
                    <TableCell className="px-6">
                      <div className="flex flex-col min-w-0">
                        <span className="font-black text-sm tracking-tight truncate max-w-[250px]">{budget.client.nomeFantasia}</span>
                        <span className="text-[9px] font-bold text-muted-foreground opacity-60 uppercase">{budget.client.cpfCnpj}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 text-center">
                        <Badge variant="outline" className={cn("text-[9px] font-black uppercase h-5", projectStatusMap[budget.projectStatus || 'Não iniciado'].class)}>
                            {projectStatusMap[budget.projectStatus || 'Não iniciado'].label}
                        </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right font-black text-sm text-foreground">{formatCurrency(budget.value)}</TableCell>
                    <TableCell className="px-6 text-center">
                      <Badge variant="outline" className={cn("gap-1.5 text-[9px] font-black uppercase h-6 px-3 shadow-sm", config.class)}>
                        <StatusIcon size={10} />
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      {status === 'A faturar' ? (
                        <Button 
                          size="sm" 
                          className="h-8 rounded-lg font-black uppercase tracking-tighter shadow-md"
                          onClick={(e) => { e.stopPropagation(); handleRequestInvoice(budget.id); }} 
                          disabled={isPending}
                        >
                          <FileText className="mr-1.5 h-3.5 w-3.5" />
                          Emitir NF
                        </Button>
                      ) : status === 'Liberado' ? (
                        <Badge variant="secondary" className="font-bold italic text-[9px] uppercase">Em Fila API</Badge>
                      ) : (
                        <span className="text-[10px] font-black font-mono text-primary bg-primary/5 px-2 py-1 rounded">NF: {budget.invoiceNumber || '---'}</span>
                      )}
                    </TableCell>
                  </TableRow>
                  
                  {isExpanded && (
                    <TableRow className="bg-primary/5 hover:bg-primary/5 border-t-0 animate-in slide-in-from-top-2 duration-300">
                      <TableCell colSpan={7} className="p-0">
                        <div className="px-12 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                          
                          {/* Dados Fiscais */}
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary">
                                <ShieldCheck size={16} />
                                <h4 className="text-[10px] font-black uppercase tracking-widest">Estrutura Fiscal</h4>
                            </div>
                            <Card className="shadow-none border-primary/10 bg-background/50">
                              <CardContent className="p-4 space-y-4">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground">Inscrição Est./Mun.</p>
                                    <p className="text-xs font-bold font-mono">{budget.client.inscricaoEstadual || 'Isento'} / {budget.client.inscricaoMunicipal || '---'}</p>
                                </div>
                                <div className="space-y-2 border-t pt-3">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground">Itens da NF:</p>
                                    {budget.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-[10px] border-b border-muted/50 last:border-0 pb-1.5">
                                            <span className="truncate font-bold text-muted-foreground mr-4">{item.description}</span>
                                            <span className="font-black text-primary font-mono">{item.type === 'Produto' ? `CFOP:${item.cfop || '5101'}` : `LC:${item.serviceCode || '---'}`}</span>
                                        </div>
                                    ))}
                                </div>
                              </CardContent>
                            </Card>
                          </div>

                          {/* Cronograma */}
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary">
                                <TrendingUp size={16} />
                                <h4 className="text-[10px] font-black uppercase tracking-widest">Ciclo de Caixa</h4>
                            </div>
                            <Card className="shadow-none border-primary/10 bg-background/50">
                                <CardContent className="p-4 space-y-2">
                                    {hasInstallments ? budget.paymentTerm?.installments.map((inst, idx) => (
                                        <div key={idx} className="flex justify-between items-center p-2 rounded-xl border bg-muted/20 hover:bg-primary/5 transition-colors">
                                            <div className="flex flex-col">
                                                <span className="text-[9px] font-black uppercase opacity-40">Parc. {idx + 1}</span>
                                                <span className="text-[10px] font-black text-foreground">{formatDate(calculateDueDate(budget.closedDate, inst.days))}</span>
                                            </div>
                                            <span className="text-[11px] font-black text-primary">{formatCurrency(budget.value * (inst.percentage / 100))}</span>
                                        </div>
                                    )) : (
                                        <div className="text-center py-6">
                                            <p className="text-[10px] font-black uppercase text-muted-foreground italic">À vista (100% Antecipado)</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                          </div>

                          {/* Gestão Operacional */}
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary">
                                <PlayCircle size={16} />
                                <h4 className="text-[10px] font-black uppercase tracking-widest">Execução Técnica</h4>
                            </div>
                            <Card className="shadow-none border-primary/10 bg-background/50">
                                <CardContent className="p-4 space-y-4">
                                    <div className="space-y-2">
                                        <p className="text-[9px] font-black uppercase text-muted-foreground">Mudar Status de Obra:</p>
                                        <Select 
                                            defaultValue={budget.projectStatus || 'Não iniciado'}
                                            onValueChange={(val) => handleUpdateProjectStatus(budget.id, val as ProjectStatus)}
                                            disabled={isPending}
                                        >
                                            <SelectTrigger className="h-10 text-xs font-bold rounded-xl"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {PROJECT_STATUSES.map(s => <SelectItem key={s} value={s} className="font-bold">{s}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="flex items-center justify-between pt-3 border-t border-dashed">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black uppercase text-muted-foreground">Previsão Entrega</span>
                                            <span className="text-[11px] font-black">{formatDate(budget.deliveryDate)}</span>
                                        </div>
                                        <Calendar size={16} className="text-primary/40" />
                                    </div>
                                </CardContent>
                            </Card>
                          </div>

                          {/* Anexos e Documentos */}
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary">
                                <Paperclip size={16} />
                                <h4 className="text-[10px] font-black uppercase tracking-widest">Arquivo do Projeto</h4>
                            </div>
                            <div className="space-y-2">
                                {budget.attachments?.length ? budget.attachments.map((file, idx) => (
                                    <a key={idx} href={file.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-xl border border-primary/10 bg-background hover:bg-primary/5 transition-all group">
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-[10px] font-bold truncate">{file.name}</span>
                                            <span className="text-[8px] font-black uppercase opacity-40">Documento Técnico</span>
                                        </div>
                                        <ExternalLink size={12} className="text-primary opacity-0 group-hover:opacity-100" />
                                    </a>
                                )) : (
                                    <div className="border-2 border-dashed border-primary/10 rounded-2xl p-6 text-center space-y-2">
                                        <ReceiptText className="h-6 w-6 text-muted-foreground mx-auto opacity-20" />
                                        <p className="text-[9px] font-black uppercase text-muted-foreground/40 leading-tight">Nenhum documento<br/>anexado à OS</p>
                                    </div>
                                )}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="h-48 text-center">
                <div className="flex flex-col items-center justify-center opacity-40 italic">
                  <Building2 size={40} className="mb-4 text-muted-foreground" />
                  <p className="font-bold text-lg tracking-tighter">Fila de faturamento vazia.</p>
                  <p className="text-sm">Orçamentos fechados aparecerão aqui automaticamente.</p>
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
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <ReceiptText size={20} />
              </div>
              <div>
                  <h2 className="text-2xl font-black tracking-tighter">Mesa de Faturamento</h2>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">Gestão Fiscal e Conciliação</p>
              </div>
          </div>
          <div className="flex gap-2">
              <Button variant="outline" className="rounded-xl font-bold h-10 border-primary/10"><Info size={16} className="mr-2" /> Guia Fiscal</Button>
          </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6 mb-6">
          <TabsList className="bg-muted/50 p-1 rounded-xl h-11 border border-primary/5">
            <TabsTrigger value="all" className="text-xs font-black uppercase px-6 rounded-lg data-[state=active]:shadow-md">Todos</TabsTrigger>
            <TabsTrigger value="to-bill" className="text-xs font-black uppercase px-6 rounded-lg data-[state=active]:shadow-md">A Faturar</TabsTrigger>
            <TabsTrigger value="requested" className="text-xs font-black uppercase px-6 rounded-lg data-[state=active]:shadow-md">Em Fila</TabsTrigger>
            <TabsTrigger value="billed" className="text-xs font-black uppercase px-6 rounded-lg data-[state=active]:shadow-md">Concluídos</TabsTrigger>
          </TabsList>
          
          <div className="p-3 bg-primary/5 border border-primary/10 rounded-xl flex items-center gap-3">
              <Info size={14} className="text-primary shrink-0" />
              <p className="text-[10px] font-bold text-muted-foreground leading-tight">
                  As classificações fiscais são capturadas no fechamento.<br/>Use o painel de <strong>Integrações</strong> para automatizar a SEFAZ.
              </p>
          </div>
        </div>

        <TabsContent value="all" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {renderTable(budgets)}
        </TabsContent>
        <TabsContent value="to-bill" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {renderTable(budgets.filter(b => !b.billingStatus || b.billingStatus === 'A faturar'))}
        </TabsContent>
        <TabsContent value="requested" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {renderTable(budgets.filter(b => b.billingStatus === 'Liberado'))}
        </TabsContent>
        <TabsContent value="billed" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {renderTable(budgets.filter(b => b.billingStatus === 'Faturado'))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
