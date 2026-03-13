"use client";

import * as React from "react";
import Link from "next/link";
import type { ClientWithDetails, User } from "@/lib/types";
import { DateRange } from "react-day-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, FileDown, FileUp, MoreHorizontal, PlusCircle, Search, Tag, ExternalLink } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { ClientFormDialog } from "./client-form-dialog";
import { DeleteClientAlert } from "./delete-client-alert";
import { ClientImportDialog } from "./client-import-dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ClientsViewProps {
  clients: ClientWithDetails[];
  users: User[];
}

type SortableKey = 'nomeFantasia' | 'salesCount' | 'salesValue' | 'lastSaleDate';

export function ClientsView({ clients, users }: ClientsViewProps) {
  const [sortConfig, setSortConfig] = React.useState<{ key: SortableKey; direction: 'ascending' | 'descending' }>({
    key: 'nomeFantasia',
    direction: 'ascending',
  });
  const [searchTerm, setSearchTerm] = React.useState("");
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(undefined);
  
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [isImportOpen, setImportOpen] = React.useState(false);
  const [selectedClient, setSelectedClient] = React.useState<ClientWithDetails | undefined>(undefined);


  const handleAddNew = () => {
    setSelectedClient(undefined);
    setFormOpen(true);
  };

  const handleEdit = (client: ClientWithDetails) => {
    setSelectedClient(client);
    setFormOpen(true);
  };
  
  const handleDelete = (client: ClientWithDetails) => {
    setSelectedClient(client);
    setAlertOpen(true);
  };

  const filteredAndSortedClients = React.useMemo(() => {
    let filteredItems = [...clients];

    // Search filter
    if (searchTerm) {
      const lowercasedTerm = searchTerm.toLowerCase();
      filteredItems = filteredItems.filter(client =>
        client.nomeFantasia.toLowerCase().includes(lowercasedTerm) ||
        client.razaoSocial.toLowerCase().includes(lowercasedTerm) ||
        client.cpfCnpj.toLowerCase().includes(lowercasedTerm) ||
        client.tags?.some(t => t.toLowerCase().includes(lowercasedTerm))
      );
    }
    
    // Date range filter
    if (dateRange?.from) {
        filteredItems = filteredItems.filter(client => {
            if (!client.lastSaleDate) return false;
            const saleDate = new Date(client.lastSaleDate);
            const fromDate = new Date(dateRange.from!);
            fromDate.setHours(0,0,0,0);
            
            if (dateRange.to) {
              const toDate = new Date(dateRange.to);
              toDate.setHours(23,59,59,999);
              return saleDate >= fromDate && saleDate <= toDate;
            }
            
            return saleDate >= fromDate;
        });
    }

    // Sorting
    if (sortConfig.key) {
      filteredItems.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;
        
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return filteredItems;
  }, [clients, sortConfig, searchTerm, dateRange]);

  const handleExport = () => {
    const headers = ["ID", "Razao Social", "Nome Fantasia", "CNPJ_CPF", "Email", "Telefone", "Endereco", "Area Atuacao", "Vendedor ID", "Vendas Fechadas", "Valor Acumulado"];
    const rows = filteredAndSortedClients.map(c => [
      c.id, c.razaoSocial, c.nomeFantasia, c.cpfCnpj, c.email, c.telefone, c.endereco, c.areaAtuacao, c.vendedorResponsavelId, c.salesCount || 0, c.salesValue || 0
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "exportacao_clientes.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const requestSort = (key: SortableKey) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const formatCurrency = (value: number | undefined) =>
    value ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value) : '-';
  
  const formatDate = (dateString: string | undefined) =>
    dateString ? new Intl.DateTimeFormat("pt-BR", {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(new Date(dateString)) : '-';

  const renderSortableHeader = (label: string, key: SortableKey, align: 'left' | 'center' | 'right' = 'left') => (
    <TableHead className={cn("px-6 text-[10px] font-black uppercase tracking-widest", align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : '')}>
      <Button variant="ghost" onClick={() => requestSort(key)} className="-ml-4 h-8 px-2 text-[10px] font-black uppercase hover:bg-transparent">
        {label}
        <ArrowUpDown className="ml-2 h-3 w-3 opacity-40" />
      </Button>
    </TableHead>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full flex-1">
            <div className="relative w-full sm:w-auto flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Buscar cliente, CNPJ ou tag..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 h-11 rounded-xl bg-card border-primary/10 shadow-sm"
                />
            </div>
            <DateRangePicker date={dateRange} onDateChange={setDateRange} className="w-full sm:w-auto h-11" />
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
            <Button variant="outline" size="lg" className="h-11 rounded-xl font-bold border-primary/10" onClick={handleExport}>
                <FileDown className="mr-2 h-4 w-4" /> Exportar
            </Button>
            <Button variant="outline" size="lg" className="h-11 rounded-xl font-bold border-primary/10" onClick={() => setImportOpen(true)}>
                <FileUp className="mr-2 h-4 w-4" /> Importar Planilha
            </Button>
            <Button size="lg" onClick={handleAddNew} className="h-11 rounded-xl font-black uppercase tracking-tighter shadow-lg btn-hover-effect">
                <PlusCircle className="mr-2 h-4 w-4" /> Novo Cliente
            </Button>
        </div>
      </div>
      
      <Card className="overflow-hidden border border-primary/5 shadow-sm bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  {renderSortableHeader('Cliente', 'nomeFantasia')}
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Contato & Tags</TableHead>
                  {renderSortableHeader('Vendas', 'salesCount', 'center')}
                  {renderSortableHeader('Valor Acumulado', 'salesValue', 'right')}
                  {renderSortableHeader('Última Venda', 'lastSaleDate', 'center')}
                  <TableHead className="text-right whitespace-nowrap px-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedClients.length > 0 ? (
                  filteredAndSortedClients.map((client) => (
                    <TableRow key={client.id} className="hover:bg-muted/5 transition-all group">
                      <TableCell className="px-6 py-4">
                        <div className="flex flex-col min-w-0">
                          <Link href={`/clients/${client.id}`} className="font-black text-primary hover:underline truncate max-w-[220px] text-sm tracking-tight">
                            {client.nomeFantasia}
                          </Link>
                          <span className="text-[10px] font-mono font-bold text-muted-foreground opacity-60">{client.cpfCnpj}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6">
                         <div className="text-xs font-bold truncate max-w-[180px] text-muted-foreground" title={client.email}>{client.email}</div>
                         <div className="flex flex-wrap gap-1 mt-1.5">
                            {client.tags?.map(tag => (
                              <Badge key={tag} variant="outline" className="text-[8px] px-1.5 h-4 flex items-center gap-1 uppercase tracking-tighter opacity-60">
                                  <Tag size={6} /> {tag}
                              </Badge>
                            ))}
                         </div>
                      </TableCell>
                      <TableCell className="text-center font-black text-sm px-6">{client.salesCount || 0}</TableCell>
                      <TableCell className="text-right font-black text-sm px-6 text-primary whitespace-nowrap">{formatCurrency(client.salesValue)}</TableCell>
                      <TableCell className="text-center whitespace-nowrap text-[10px] font-bold px-6 text-muted-foreground">{formatDate(client.lastSaleDate)}</TableCell>
                      <TableCell className="text-right px-6">
                         <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-lg border border-primary/5 bg-background shadow-sm">
                                <Link href={`/clients/${client.id}`}><ExternalLink size={14} /></Link>
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg border border-primary/5 bg-background shadow-sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-xl border-primary/5 shadow-xl">
                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest opacity-40">Gestão</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-xs font-bold" onClick={() => handleEdit(client)}>Editar Detalhes</DropdownMenuItem>
                                <DropdownMenuItem className="text-xs font-bold text-destructive focus:text-destructive focus:bg-destructive/5" onClick={() => handleDelete(client)}>
                                    Excluir Registro
                                </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                         </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center italic opacity-40">
                        <Search size={40} className="mb-4" />
                        <p>Nenhum cliente encontrado para sua pesquisa.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

       <ClientFormDialog
        open={isFormOpen}
        onOpenChange={setFormOpen}
        users={users}
        client={selectedClient}
      />
      <DeleteClientAlert
        open={isAlertOpen}
        onOpenChange={setAlertOpen}
        client={selectedClient}
      />
      <ClientImportDialog
        open={isImportOpen}
        onOpenChange={setImportOpen}
      />
    </div>
  );
}
