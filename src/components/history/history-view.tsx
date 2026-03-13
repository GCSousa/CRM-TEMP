"use client";

import * as React from "react";
import Link from "next/link";
import type { ContactHistoryWithClient, Client } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PlusCircle, MessageCircle, Phone, Mail, CalendarClock, History, ArrowRight, UserCheck, Trash2, Edit, AlertCircle, CheckCircle2, Search } from "lucide-react";
import { HistoryFormDialog } from "./history-form-dialog";
import { DeleteHistoryAlert } from "./delete-history-alert";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { isPast, startOfDay } from "date-fns";

/**
 * @fileoverview Visualização de Histórico de Follow-ups.
 * Gerenciamento funcional de contatos com avisos automáticos de atraso.
 */

interface HistoryViewProps {
  history: ContactHistoryWithClient[];
  clients: Client[];
}

export function HistoryView({ history, clients }: HistoryViewProps) {
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [selectedHistory, setSelectedHistory] = React.useState<ContactHistoryWithClient | undefined>(undefined);
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredHistory = history.filter(h => 
    h.client.nomeFantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.contactedPerson.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString?: string, options: Intl.DateTimeFormatOptions = {}) => {
    if (!dateString) return '-';
    return new Intl.DateTimeFormat("pt-BR", options).format(new Date(dateString));
  }

  const getIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('whatsapp')) return <div className="p-2 bg-green-500/10 rounded-lg text-green-600"><MessageCircle size={16} /></div>;
    if (lowerType.includes('e-mail') || lowerType.includes('email')) return <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600"><Mail size={16} /></div>;
    if (lowerType.includes('ligação') || lowerType.includes('telefone')) return <div className="p-2 bg-orange-500/10 rounded-lg text-orange-600"><Phone size={16} /></div>;
    return <div className="p-2 bg-muted rounded-lg text-muted-foreground"><CalendarClock size={16} /></div>;
  }

  const checkOverdue = (followUpDate?: string, isResolved?: boolean) => {
    if (!followUpDate || isResolved) return false;
    return isPast(startOfDay(new Date(followUpDate)));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <History size={20} />
            </div>
            <div>
                <h2 className="text-2xl font-black tracking-tighter">Timeline de Cobrança</h2>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">Gestão de Follow-ups e Acordos</p>
            </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Buscar contato..." 
                    className="pl-9 h-11 rounded-xl bg-card border-primary/10" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button size="lg" className="rounded-xl font-black uppercase tracking-tighter shadow-lg btn-hover-effect" onClick={() => { setSelectedHistory(undefined); setIsFormOpen(true); }}>
                <PlusCircle className="mr-2 h-4 w-4"/> Registrar Interação
            </Button>
        </div>
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30 border-b">
                <TableRow>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cliente / Contato</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Data e Hora</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Meio Utilizado</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Assunto da Tratativa</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Situação do Follow-up</TableHead>
                  <TableHead className="text-right w-24 px-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredHistory.length > 0 ? filteredHistory.map(h => {
                  const isOverdue = checkOverdue(h.followUpDate, h.isResolved);
                  return (
                    <TableRow key={h.id} className={cn("hover:bg-muted/5 transition-all group", isOverdue && "bg-red-500/[0.02]")}>
                      <TableCell className="px-6 py-4">
                        <div className="flex flex-col min-w-0">
                          <Link href={`/clients/${h.client.id}`} className="font-black text-primary hover:underline truncate text-sm tracking-tight">
                            {h.client.nomeFantasia}
                          </Link>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground mt-1">
                              <UserCheck size={10} className="text-primary/40" />
                              <span>{h.contactedPerson}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 font-mono text-[10px] font-bold text-muted-foreground whitespace-nowrap">
                          {formatDate(h.contactDate, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell className="px-6">
                        <div className="flex items-center gap-3">
                          {getIcon(h.type)}
                          <span className="text-xs font-black uppercase tracking-tighter">{h.type}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 max-w-xs">
                          <p className="text-xs font-medium text-foreground line-clamp-2 leading-relaxed" title={h.subject}>{h.subject}</p>
                      </TableCell>
                      <TableCell className="px-6 text-center">
                        {h.isResolved ? (
                            <Badge variant="outline" className="text-[9px] font-black uppercase bg-green-500/5 text-green-600 border-green-200 h-5 px-2">
                                <CheckCircle2 size={10} className="mr-1" /> Resolvido
                            </Badge>
                        ) : h.followUpDate ? (
                            <Badge variant="outline" className={cn(
                                "text-[9px] font-black uppercase h-5 px-2",
                                isOverdue ? "bg-red-500/10 text-red-600 border-red-300 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.2)]" : "bg-orange-500/5 text-orange-600 border-orange-200"
                            )}>
                                {isOverdue ? <AlertCircle size={10} className="mr-1" /> : <CalendarClock size={10} className="mr-1" />}
                                {isOverdue ? "Atrasado: " : "Agendado: "} {formatDate(h.followUpDate, { day: '2-digit', month: '2-digit' })}
                            </Badge>
                        ) : (
                            <span className="text-[10px] font-bold text-muted-foreground/30 uppercase tracking-widest">Sem pendência</span>
                        )}
                      </TableCell>
                      <TableCell className="px-6">
                          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 bg-background border border-primary/5 rounded-lg shadow-sm" onClick={() => { setSelectedHistory(h); setIsFormOpen(true); }}>
                                <Edit size={14} className="text-primary" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 bg-background border border-destructive/5 rounded-lg shadow-sm hover:bg-destructive/5" onClick={() => { setSelectedHistory(h); setIsAlertOpen(true); }}>
                                <Trash2 size={14} className="text-destructive" />
                            </Button>
                          </div>
                      </TableCell>
                    </TableRow>
                  )
                }) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-64 text-center">
                      <div className="flex flex-col items-center justify-center italic opacity-40">
                        <CalendarClock size={48} className="mb-4 text-muted-foreground" />
                        <p className="font-bold text-lg tracking-tighter">Nenhuma interação registrada.</p>
                        <p className="text-sm">Registre contatos de cobrança para manter o fluxo financeiro saudável.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <HistoryFormDialog 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        history={selectedHistory} 
        clients={clients} 
      />
      <DeleteHistoryAlert 
        open={isAlertOpen} 
        onOpenChange={setIsAlertOpen} 
        historyId={selectedHistory?.id} 
      />
    </div>
  );
}
