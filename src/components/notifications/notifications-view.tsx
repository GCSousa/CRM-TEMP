"use client";

import * as React from "react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import type { NotificationWithClient } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { ArrowRight, Check, AlertCircle, Clock, FileWarning, BellRing, CheckCircle2, Archive, ExternalLink, Search, Filter, Printer, CalendarIcon, List, LayoutGrid, X } from "lucide-react";
import { markNotificationAsRead } from "@/app/actions/notificationActions";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * @fileoverview Visualização de Alertas Financeiros.
 * Monitoramento crítico de inadimplência e atrasos fiscais.
 */

interface NotificationsViewProps {
  notifications: NotificationWithClient[];
}

export function NotificationsView({ notifications: initialNotifications }: NotificationsViewProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("todos");
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>();
  const [viewMode, setViewMode] = React.useState<'cards' | 'table'>('cards');

  // Modal State para Novo Follow-up
  const [followUpModalOpen, setFollowUpModalOpen] = React.useState(false);
  const [selectedFollowUp, setSelectedFollowUp] = React.useState<NotificationWithClient | null>(null);
  const [newFollowUpDate, setNewFollowUpDate] = React.useState<Date | undefined>(new Date(Date.now() + 86400000));
  const [newFollowUpType, setNewFollowUpType] = React.useState("Telefone");
  const [newFollowUpObservations, setNewFollowUpObservations] = React.useState("");

  const handleClearFilters = () => {
    setSearchTerm("");
    setTypeFilter("todos");
    setDateRange(undefined);
  };

  const handleMarkAsRead = (notificationId: string) => {
    startTransition(async () => {
      const result = await markNotificationAsRead(notificationId);
      if (result.success) {
        toast({ title: "Resolvido", description: "O alerta financeiro foi arquivado." });
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  const handleOpenFollowUpModal = (notification: NotificationWithClient) => {
    setSelectedFollowUp(notification);
    setNewFollowUpDate(new Date(Date.now() + 86400000));
    setNewFollowUpType("Telefone");
    setNewFollowUpObservations("");
    setFollowUpModalOpen(true);
  };

  const handleSaveFollowUp = () => {
    if (!selectedFollowUp) return;

    startTransition(async () => {
      // 1. Marca o follow-up original como resolvido
      const result = await markNotificationAsRead(selectedFollowUp.id);

      if (result.success) {
        // 2. Em um cenário real, aqui chamaríamos a Server Action para criar o novo histórico.
        // ex: await createContactHistory({...})
        toast({
          title: "Follow-up Registrado",
          description: `Novo contato agendado para ${newFollowUpDate ? format(newFollowUpDate, 'dd/MM/yyyy') : 'breve'}. O alerta anterior foi encerrado.`
        });
        setFollowUpModalOpen(false);
        setSelectedFollowUp(null);
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  const formatDate = (dateString: string, options: Intl.DateTimeFormatOptions = {}) => {
    if (!dateString) return '-';
    const defaultOptions: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    };
    return new Intl.DateTimeFormat("pt-BR", { ...defaultOptions, ...options }).format(new Date(dateString));
  }

  const getAlertConfig = (type: string) => {
    switch (type) {
      case 'Financeiro (Atrasado)':
      case 'Parcela Vencida':
        return {
          icon: <AlertCircle size={18} />,
          class: "bg-red-500/5 border-red-500/20 text-red-600",
          dot: "bg-red-500"
        };
      case 'Financeiro (Aberto)':
      case 'NF Pendente':
        return {
          icon: <FileWarning size={18} />,
          class: "bg-yellow-500/5 border-yellow-500/20 text-yellow-600",
          dot: "bg-yellow-500"
        };
      case 'Orçamento (Atrasado)':
        return {
          icon: <Clock size={18} />,
          class: "bg-orange-500/5 border-orange-500/20 text-orange-600",
          dot: "bg-orange-500"
        };
      case 'Orçamento (Aberto)':
        return {
          icon: <FileWarning size={18} />,
          class: "bg-blue-500/5 border-blue-500/20 text-blue-600",
          dot: "bg-blue-500"
        };
      case 'Follow (Atrasado)':
      case 'Follow-up Atrasado':
      case 'Promessa Vencida':
        return {
          icon: <Clock size={18} />,
          class: "bg-rose-500/5 border-rose-500/20 text-rose-600",
          dot: "bg-rose-500"
        };
      case 'Follow (Aberto)':
      case 'Follow-up Aberto':
        return {
          icon: <BellRing size={18} />,
          class: "bg-emerald-500/5 border-emerald-500/20 text-emerald-600",
          dot: "bg-emerald-500"
        };
      default:
        return {
          icon: <BellRing size={18} />,
          class: "bg-primary/5 border-primary/20 text-primary",
          dot: "bg-primary"
        };
    }
  }

  const handlePrint = () => {
    window.print();
  };

  const filteredNotifications = React.useMemo(() => {
    return initialNotifications.filter((n) => {
      // Filtrar por busca textual
      const matchesSearch =
        n.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.client.nomeFantasia.toLowerCase().includes(searchTerm.toLowerCase());

      // Filtrar por Tipo selecionado
      const matchesType = typeFilter === "todos" || n.type.includes(typeFilter);

      // Filtrar por Range de Data
      let matchesDate = true;
      if (dateRange?.from) {
        const itemDate = new Date(n.createdAt);
        // Remove tempo para comparação exata de data
        const dateWithoutTime = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
        const fromDate = new Date(dateRange.from.getFullYear(), dateRange.from.getMonth(), dateRange.from.getDate());
        let toDate = fromDate;

        if (dateRange.to) {
          toDate = new Date(dateRange.to.getFullYear(), dateRange.to.getMonth(), dateRange.to.getDate());
        }

        matchesDate = dateWithoutTime >= fromDate && dateWithoutTime <= toDate;
      }

      return matchesSearch && matchesType && matchesDate;
    });
  }, [initialNotifications, searchTerm, typeFilter, dateRange]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <BellRing size={20} />
            </div>
            <div>
                <h2 className="text-2xl font-black tracking-tighter">Central de Alertas Financeiros</h2>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">Monitoramento de Inadimplência e Pendências</p>
            </div>
        </div>
        
        <Button onClick={handlePrint} variant="outline" className="h-10 px-6 font-bold shadow-sm shrink-0">
          <Printer className="mr-2 h-4 w-4" /> Exportar PDF
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-4 bg-muted/20 p-4 rounded-2xl border border-primary/5 print:hidden">
        <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Buscar por cliente, motivo ou valor..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="pl-10 h-10 rounded-xl bg-background border-primary/10 shadow-sm w-full" 
            />
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 shrink-0">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px] h-10 rounded-xl bg-background border-primary/10 font-medium">
              <Filter className="mr-2 h-4 w-4 opacity-50" />
              <SelectValue placeholder="Todos os Tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os Tipos</SelectItem>
              <SelectItem value="Financeiro">Financeiros</SelectItem>
              <SelectItem value="Orçamento">Orçamentos</SelectItem>
              <SelectItem value="Follow">Follow-ups</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full sm:w-[260px] justify-start text-left font-medium h-10 rounded-xl bg-background border-primary/10",
                  !dateRange && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, "LLL dd, y", { locale: ptBR })} -{" "}
                      {format(dateRange.to, "LLL dd, y", { locale: ptBR })}
                    </>
                  ) : (
                    format(dateRange.from, "LLL dd, y", { locale: ptBR })
                  )
                ) : (
                  <span>Filtrar por data</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-2xl" align="end">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
                locale={ptBR}
              />
            </PopoverContent>
          </Popover>

          {(searchTerm || typeFilter !== "todos" || dateRange) && (
            <Button variant="ghost" className="h-10 px-3 text-muted-foreground hover:text-foreground" onClick={handleClearFilters}>
              <X className="h-4 w-4 mr-2" /> Limpar
            </Button>
          )}

          <div className="flex bg-muted/50 p-1 rounded-xl border border-primary/5 sm:ml-4 print:hidden shrink-0">
            <Button
              variant={viewMode === 'cards' ? 'secondary' : 'ghost'}
              size="sm"
              className={cn("px-4 rounded-lg transition-all", viewMode === 'cards' && "bg-background shadow-sm")}
              onClick={() => setViewMode('cards')}
            >
              <LayoutGrid className="h-4 w-4 sm:mr-2" /> <span className="hidden sm:inline">Cards</span>
            </Button>
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="sm"
              className={cn("px-4 rounded-lg transition-all", viewMode === 'table' && "bg-background shadow-sm")}
              onClick={() => setViewMode('table')}
            >
              <List className="h-4 w-4 sm:mr-2" /> <span className="hidden sm:inline">Lista</span>
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'cards' ? (
        <div className="grid gap-4 print:grid-cols-1 print:gap-2">
          {filteredNotifications.length > 0 ? filteredNotifications.map(n => {
              const config = getAlertConfig(n.type);
              return (
                <Card key={n.id} className={cn(
                    "group transition-all duration-300 border-none shadow-sm overflow-hidden",
                    n.isRead ? "opacity-50 grayscale bg-muted/30" : "hover:shadow-md"
                )}>
                    <CardContent className="p-0">
                        <div className="flex flex-col sm:flex-row sm:items-stretch min-h-[100px]">
                            {/* Faixa Lateral de Status */}
                            <div className={cn("w-1.5 shrink-0", n.isRead ? "bg-muted-foreground/20" : config.dot)} />
                            
                            <div className="flex-1 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                <div className="flex items-start gap-5">
                                    <div className={cn("p-3 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm", config.class)}>
                                        {config.icon}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Badge variant={n.isRead ? 'secondary' : 'outline'} className={cn("text-[9px] font-black uppercase px-2 h-5", !n.isRead && config.class)}>
                                                {n.type}
                                            </Badge>
                                            {n.id?.startsWith('mock-') && (
                                              <Badge variant="secondary" className="text-[9px] font-black uppercase px-2 h-5 bg-purple-500/10 text-purple-600 border-purple-500/20">
                                                Simulação
                                              </Badge>
                                            )}
                                            <span className="text-[10px] font-mono font-bold text-muted-foreground opacity-60">{formatDate(n.createdAt, { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <p className="text-sm font-black text-foreground tracking-tight leading-tight">{n.message}</p>
                                        <div className="flex items-center gap-2 text-xs font-bold mt-2">
                                            <span className="text-muted-foreground uppercase text-[10px] tracking-widest opacity-60">Cliente:</span>
                                            <Link href={`/clients/${n.client.id}`} className="text-primary hover:underline flex items-center gap-1">
                                                {n.client.nomeFantasia} <ExternalLink size={10} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end shrink-0 gap-3">
                                    {n.id?.startsWith('mock-') ? (
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">Sem ações (Simulação)</span>
                                    ) : n.isRead ? (
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase text-green-600 bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/20">
                                            <CheckCircle2 size={12} /> Tratativa Realizada
                                        </div>
                                    ) : (
                                        <>
                                            <Button variant="ghost" size="sm" className="text-xs font-bold opacity-60 hover:opacity-100">Ignorar</Button>
                                            
                                            {n.type.includes('Follow') ? (
                                              <Button 
                                                  size="sm" 
                                                  disabled={isPending} 
                                                  className="rounded-xl font-black uppercase tracking-tighter shadow-md bg-blue-600 hover:bg-blue-700 text-white"
                                                  onClick={() => {
                                                    // Futura chamada para modal/nova tela de registro de Follow-up conectado
                                                    toast({ title: "Em Breve", description: "O registro de novo Follow-up vinculando ao antigo será aberto aqui." });
                                                  }}
                                              >
                                                  <ArrowRight className="mr-2 h-3.5 w-3.5"/> Registrar Follow-up
                                              </Button>
                                            ) : (
                                              <Button 
                                                  size="sm" 
                                                  onClick={() => handleMarkAsRead(n.id)} 
                                                  disabled={isPending} 
                                                  className="rounded-xl font-black uppercase tracking-tighter shadow-md btn-hover-effect"
                                              >
                                                  <Archive className="mr-2 h-3.5 w-3.5"/> Encerrar
                                              </Button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
              )
          }) : (
              <Card className="border-dashed border-2 bg-muted/10 py-20">
                  <CardContent className="flex flex-col items-center justify-center text-center">
                      <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center text-green-600 mb-4 border border-green-500/20 shadow-inner">
                        <CheckCircle2 size={32} />
                      </div>
                      <h3 className="text-xl font-black tracking-tight mb-1 text-foreground">Ambiente Seguro</h3>
                      <p className="text-sm text-muted-foreground font-medium max-w-sm">Parabéns! Não existem pendências financeiras críticas ou promessas de pagamento vencidas para hoje.</p>
                  </CardContent>
              </Card>
          )}
          </div>
        ) : (
          <div className="rounded-xl border border-primary/10 bg-card overflow-hidden">
            <Table className="print:text-xs print:border print:border-collapse">
              <TableHeader className="bg-muted/30 print:bg-muted/10">
                <TableRow>
                  <TableHead className="w-[150px] font-black uppercase tracking-widest text-[10px] print:text-[8px] print:p-2">Data</TableHead>
                  <TableHead className="font-black uppercase tracking-widest text-[10px] print:text-[8px] print:p-2">Tipo</TableHead>
                  <TableHead className="font-black uppercase tracking-widest text-[10px] print:text-[8px] print:p-2">Cliente</TableHead>
                  <TableHead className="min-w-[300px] font-black uppercase tracking-widest text-[10px] print:text-[8px] print:p-2">Mensagem</TableHead>
                  <TableHead className="text-right font-black uppercase tracking-widest text-[10px] print:hidden">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNotifications.length > 0 ? filteredNotifications.map(n => {
                  const config = getAlertConfig(n.type);
                  return (
                    <TableRow key={n.id} className={cn("transition-colors print:border-b", n.isRead && "opacity-50 grayscale bg-muted/30")}>
                      <TableCell className="whitespace-nowrap font-mono text-xs print:text-[9px] print:p-2">
                        {formatDate(n.createdAt, { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell className="print:p-2">
                        <div className="flex items-center gap-2">
                          <div className={cn("h-2 w-2 rounded-full print:hidden", config.dot)} />
                          <span className="font-bold text-xs print:text-[9px] print:text-black">{n.type}</span>
                          {n.id?.startsWith('mock-') && (
                            <Badge variant="secondary" className="text-[8px] font-black uppercase px-1.5 h-4 bg-purple-500/10 text-purple-600 border-purple-500/20 print:hidden">
                              Sim
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-sm print:text-[9px] print:text-black print:p-2">
                        {n.client.nomeFantasia}
                      </TableCell>
                      <TableCell className="text-sm print:text-[10px] print:text-black print:leading-tight print:p-2">
                        {n.message}
                      </TableCell>
                      <TableCell className="text-right print:hidden">
                        {n.id?.startsWith('mock-') ? (
                          <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50 whitespace-nowrap">Sem ações (Simulação)</span>
                        ) : n.isRead ? (
                          <span className="text-[10px] font-black uppercase text-green-600 bg-green-500/10 px-2 py-1 rounded-full whitespace-nowrap">
                            Resolvido
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            {n.type.includes('Follow') ? (
                              <Button 
                                size="sm" 
                                disabled={isPending} 
                                className="h-8 rounded-lg font-bold text-[10px] bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={() => {
                                  toast({ title: "Em Breve", description: "O registro de novo Follow-up vinculando ao antigo será aberto aqui." });
                                }}
                              >
                                <ArrowRight className="mr-1.5 h-3 w-3"/> Novo Follow-up
                              </Button>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => handleMarkAsRead(n.id)} 
                                disabled={isPending} 
                                className="h-8 rounded-lg font-bold text-xs hover:bg-muted"
                              >
                                <Archive className="mr-2 h-3.5 w-3.5"/> Encerrar
                              </Button>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                }) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground print:text-[10px] print:p-4">
                      Nenhuma pendência encontrada com os filtros atuais.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

      {/* Modal de Novo Follow-up */}
      <Dialog open={followUpModalOpen} onOpenChange={setFollowUpModalOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black tracking-tight flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Registrar Follow-up
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Agende um novo retorno e encerre o alerta atual para: <br />
              <strong className="text-foreground">{selectedFollowUp?.client.nomeFantasia}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fup-date" className="text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Data
              </Label>
              <div className="col-span-3">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal rounded-xl h-10",
                        !newFollowUpDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {newFollowUpDate ? format(newFollowUpDate as Date, "PPP", { locale: ptBR }) : <span>Selecione uma data</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-2xl" align="start">
                    <Calendar
                      mode="single"
                      selected={newFollowUpDate}
                      onSelect={setNewFollowUpDate}
                      initialFocus
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fup-type" className="text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Tipo
              </Label>
              <Select value={newFollowUpType} onValueChange={setNewFollowUpType}>
                <SelectTrigger className="col-span-3 rounded-xl h-10">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Telefone">Telefone</SelectItem>
                  <SelectItem value="E-mail">E-mail</SelectItem>
                  <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                  <SelectItem value="Visita Técnica">Visita Técnica</SelectItem>
                  <SelectItem value="Outros">Outros</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="fup-obs" className="text-right mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Obs
              </Label>
              <Textarea
                id="fup-obs"
                value={newFollowUpObservations}
                onChange={(e) => setNewFollowUpObservations(e.target.value)}
                placeholder="Detalhes deste contato ou o que foi acordado..."
                className="col-span-3 min-h-[100px] resize-none rounded-xl bg-background"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setFollowUpModalOpen(false)} className="rounded-xl h-10 font-bold px-6">
              Cancelar
            </Button>
            <Button 
                onClick={handleSaveFollowUp} 
                className="rounded-xl h-10 bg-blue-600 hover:bg-blue-700 text-white shadow-md font-bold px-6"
                disabled={isPending || !newFollowUpDate}
            >
              {isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
