"use client";

import * as React from "react";
import type { Service, ServiceType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MoreHorizontal, PlusCircle, Search, Wrench, FileDown, FileUp } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ServiceFormDialog } from "./service-form-dialog";
import { DeleteServiceAlert } from "./delete-service-alert";
import { ServiceImportDialog } from "./service-import-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface ServicesViewProps {
  initialServices: Service[];
  manHourCost: number;
}

export function ServicesView({ initialServices, manHourCost }: ServicesViewProps) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [isImportOpen, setImportOpen] = React.useState(false);
  const [selectedService, setSelectedService] = React.useState<Service | undefined>(undefined);
  const [searchTerm, setSearchTerm] = React.useState("");

  const handleAddNew = () => {
    setSelectedService(undefined);
    setFormOpen(true);
  };

  const handleEdit = (service: Service) => {
    setSelectedService(service);
    setFormOpen(true);
  };
  
  const handleDelete = (service: Service) => {
    setSelectedService(service);
    setAlertOpen(true);
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);

  const serviceTypeMap: Record<ServiceType, string> = {
    'padrão': "Padrão",
    'derivado': "Derivado",
  };

  const filteredServices = initialServices.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.serviceCode?.includes(searchTerm)
  );

  const handleExport = () => {
    const headers = ["ID", "Nome", "Descricao", "Custo Base", "Unidade", "Tipo", "Codigo Servico"];
    const rows = filteredServices.map(s => [
      s.id, s.name, s.description, s.cost, s.unit || "h", s.serviceType || "padrão", s.serviceCode || ""
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "exportacao_servicos.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Buscar por nome ou código LC116..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-11 rounded-xl bg-card border-primary/10 shadow-sm"
            />
        </div>
        <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="lg" className="h-11 rounded-xl font-bold border-primary/10" onClick={handleExport}>
                <FileDown className="mr-2 h-4 w-4" /> Exportar
            </Button>
            <Button variant="outline" size="lg" className="h-11 rounded-xl font-bold border-primary/10" onClick={() => setImportOpen(true)}>
                <FileUp className="mr-2 h-4 w-4" /> Importar Planilha
            </Button>
            <Button onClick={handleAddNew} size="lg" className="h-11 rounded-xl font-black uppercase tracking-tighter shadow-lg btn-hover-effect">
              <PlusCircle className="mr-2 h-4 w-4" /> Novo Serviço
            </Button>
        </div>
      </div>

      <Card className="overflow-hidden border border-primary/5 shadow-sm bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Serviço Técnico</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-center">Tipo</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-center">Unidade</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-right">Custo Base</TableHead>
                  <TableHead className="text-right w-[100px] px-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredServices.length > 0 ? (
                  filteredServices.map((service) => (
                    <TableRow key={service.id} className="hover:bg-muted/5 transition-all group">
                      <TableCell className="px-6 py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-black text-sm tracking-tight mb-1">{service.name}</span>
                          {service.serviceCode && <span className="text-[10px] font-mono font-bold text-muted-foreground opacity-60">Cod: {service.serviceCode}</span>}
                        </div>
                      </TableCell>
                      <TableCell className="text-center px-6">
                        <Badge variant={service.serviceType === 'derivado' ? 'secondary' : 'outline'} className="text-[9px] font-black uppercase tracking-widest h-5">
                          {service.serviceType ? serviceTypeMap[service.serviceType] : 'Padrão'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center px-6 font-bold text-xs text-muted-foreground">
                        {service.serviceType === 'derivado' ? '-' : service.unit}
                      </TableCell>
                      <TableCell className="text-right px-6 font-black text-sm text-primary whitespace-nowrap">
                         {service.serviceType === 'derivado' && service.percentage != null ? (
                          <span className="font-black">{service.percentage}%</span>
                        ) : (
                          formatCurrency(service.cost)
                        )}
                      </TableCell>
                      <TableCell className="text-right px-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg border border-primary/5 bg-background shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl border-primary/5 shadow-xl">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest opacity-40">Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-xs font-bold" onClick={() => handleEdit(service)}>Editar Serviço</DropdownMenuItem>
                            <DropdownMenuItem className="text-xs font-bold text-destructive focus:text-destructive focus:bg-destructive/5" onClick={() => handleDelete(service)}>
                              Excluir Item
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center italic opacity-40">
                        <Wrench size={40} className="mb-4" />
                        <p>Nenhum serviço disponível.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <ServiceFormDialog
        open={isFormOpen}
        onOpenChange={setFormOpen}
        service={selectedService}
        manHourCost={manHourCost}
        allServices={initialServices}
      />
      <DeleteServiceAlert
        open={isAlertOpen}
        onOpenChange={setAlertOpen}
        service={selectedService}
      />
      <ServiceImportDialog
        open={isImportOpen}
        onOpenChange={setImportOpen}
      />
    </div>
  );
}
