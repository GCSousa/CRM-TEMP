"use client";

import * as React from "react";
import type { ActivityLog } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, User, Clipboard, Monitor, ShieldCheck, Filter, Trash2, Edit, PlusCircle, LayoutGrid, KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface LogsViewProps {
  logs: ActivityLog[];
}

export function LogsView({ logs }: LogsViewProps) {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [filterType, setFilterType] = React.useState<string>("all");

  const filteredLogs = React.useMemo(() => {
    return [...logs]
      .filter(log => {
        const matchesSearch = 
          log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.details?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesType = filterType === "all" || log.entityType === filterType;
        
        return matchesSearch && matchesType;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [logs, searchTerm, filterType]);

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date(dateString));
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'budget': return <Clipboard size={14} className="text-primary" />;
      case 'client': return <User size={14} className="text-blue-500" />;
      case 'appearance': return <LayoutGrid size={14} className="text-orange-500" />;
      case 'auth': return <KeyRound size={14} className="text-purple-500" />;
      default: return <Monitor size={14} className="text-muted-foreground" />;
    }
  };

  const getActionConfig = (action: string) => {
    const lowerAction = action.toLowerCase();
    if (lowerAction.includes('exclusão') || lowerAction.includes('removido') || lowerAction.includes('revogação')) {
        return { icon: <Trash2 size={10} />, class: "bg-red-500/10 text-red-600 border-red-500/20" };
    }
    if (lowerAction.includes('edição') || lowerAction.includes('atualizado')) {
        return { icon: <Edit size={10} />, class: "bg-blue-500/10 text-blue-600 border-blue-500/20" };
    }
    if (lowerAction.includes('criação') || lowerAction.includes('novo')) {
        return { icon: <PlusCircle size={10} />, class: "bg-green-500/10 text-green-600 border-green-500/20" };
    }
    if (lowerAction.includes('assumir')) {
        return { icon: <KeyRound size={10} />, class: "bg-purple-500/10 text-purple-600 border-purple-500/20" };
    }
    return { icon: <ShieldCheck size={10} />, class: "bg-muted text-muted-foreground" };
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-md group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                placeholder="Filtrar por usuário, ação ou detalhe..." 
                className="pl-10 h-11 rounded-xl bg-card border-primary/10 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full sm:w-[200px] h-11 rounded-xl border-primary/10 bg-card">
                    <div className="flex items-center gap-2"><Filter size={14} className="text-muted-foreground" /><SelectValue placeholder="Tipo de Entidade" /></div>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Todas Entidades</SelectItem>
                    <SelectItem value="budget">Orçamentos</SelectItem>
                    <SelectItem value="client">Clientes</SelectItem>
                    <SelectItem value="appearance">Personalização</SelectItem>
                    <SelectItem value="auth">Acesso (Shadowing)</SelectItem>
                    <SelectItem value="system">Sistema</SelectItem>
                </SelectContent>
            </Select>
          </div>
          <div className="p-3 bg-primary/5 border border-primary/10 rounded-xl flex items-center gap-3">
              <ShieldCheck size={14} className="text-primary shrink-0" />
              <p className="text-[10px] font-bold text-muted-foreground leading-tight">
                  Trilha de auditoria imutável.<br/>Os registros são preservados por 90 dias.
              </p>
          </div>
      </div>

      <Card className="overflow-hidden border border-primary/5 shadow-sm bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
                <TableHeader className="bg-muted/30">
                <TableRow>
                    <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Data e Hora</TableHead>
                    <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Colaborador</TableHead>
                    <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ação Realizada</TableHead>
                    <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Entidade</TableHead>
                    <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Descrição do Evento</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {filteredLogs.length > 0 ? filteredLogs.map((log) => {
                    const actionConfig = getActionConfig(log.action);
                    return (
                        <TableRow key={log.id} className="hover:bg-muted/5 transition-all group">
                        <TableCell className="px-6 py-4 whitespace-nowrap font-mono text-[10px] font-black text-muted-foreground/60">{formatDate(log.createdAt)}</TableCell>
                        <TableCell className="px-6">
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary border border-primary/10">{log.userName.substring(0,1)}</div>
                                <span className="text-xs font-black tracking-tight">{log.userName}</span>
                            </div>
                        </TableCell>
                        <TableCell className="px-6">
                            <Badge variant="outline" className={cn("gap-1.5 text-[9px] font-black uppercase h-5 px-2", actionConfig.class)}>
                                {actionConfig.icon}
                                {log.action}
                            </Badge>
                        </TableCell>
                        <TableCell className="px-6">
                            <div className="flex items-center gap-2">
                            {getEntityIcon(log.entityType)}
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{log.entityType}</span>
                            {log.entityId && <span className="text-[9px] text-primary/40 font-mono font-black group-hover:text-primary transition-colors">#{log.entityId.split('-').pop()}</span>}
                            </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 max-w-md">
                            <p className="text-[11px] font-medium text-muted-foreground leading-relaxed line-clamp-2">{log.details}</p>
                        </TableCell>
                        </TableRow>
                    );
                }) : (
                    <TableRow>
                    <TableCell colSpan={5} className="h-64 text-center">
                        <div className="flex flex-col items-center justify-center opacity-40 italic">
                        <Monitor size={48} className="mb-4 text-muted-foreground" />
                        <p className="font-bold text-lg tracking-tighter">Sem registros de atividade.</p>
                        <p className="text-sm">As ações administrativas aparecerão aqui automaticamente.</p>
                        </div>
                    </TableCell>
                    </TableRow>
                )}
                </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
