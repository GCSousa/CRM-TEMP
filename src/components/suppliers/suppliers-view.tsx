"use client";

import * as React from "react";
import type { Supplier } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, PlusCircle, FileDown, FileUp, MoreHorizontal, Truck, Tag, Trash2, Edit } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { SupplierFormDialog } from "./supplier-form-dialog";
import { SupplierImportDialog } from "./supplier-import-dialog";
import { deleteSupplier } from "@/app/actions/supplierActions";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface SuppliersViewProps {
  initialSuppliers: Supplier[];
}

export function SuppliersView({ initialSuppliers }: SuppliersViewProps) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [selectedSupplier, setSelectedSupplier] = React.useState<Supplier | undefined>(undefined);

  const filteredSuppliers = initialSuppliers.filter(s => 
    s.nomeFantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.razaoSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.cpfCnpj.includes(searchTerm) ||
    s.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    const headers = ["ID", "Razao Social", "Nome Fantasia", "CNPJ_CPF", "Email", "Telefone", "Endereco", "Categoria"];
    const rows = filteredSuppliers.map(s => [
      s.id, s.razaoSocial, s.nomeFantasia, s.cpfCnpj, s.email, s.telefone, s.endereco, s.categoria
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + 
      headers.join(",") + "\n" + 
      rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "exportacao_fornecedores.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Deseja realmente remover este fornecedor?")) {
        const result = await deleteSupplier(id);
        if (result.success) toast({ title: "Removido!" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Buscar por nome, categoria ou CNPJ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-11 rounded-xl bg-card border-primary/10 shadow-sm"
            />
        </div>
        <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="lg" className="h-11 rounded-xl font-bold border-primary/10" onClick={handleExport}>
                <FileDown className="mr-2 h-4 w-4" /> Exportar
            </Button>
            <Button variant="outline" size="lg" className="h-11 rounded-xl font-bold border-primary/10" onClick={() => setIsImportOpen(true)}>
                <FileUp className="mr-2 h-4 w-4" /> Importar Planilha
            </Button>
            <Button size="lg" className="h-11 rounded-xl font-black uppercase tracking-tighter shadow-lg btn-hover-effect" onClick={() => { setSelectedSupplier(undefined); setIsFormOpen(true); }}>
                <PlusCircle className="mr-2 h-4 w-4" /> Novo Fornecedor
            </Button>
        </div>
      </div>

      <Card className="overflow-hidden border border-primary/5 shadow-sm bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Parceiro Comercial</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Categoria</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Contato</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">CNPJ/CPF</TableHead>
                  <TableHead className="text-right w-12 px-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.length > 0 ? filteredSuppliers.map(s => (
                  <TableRow key={s.id} className="group hover:bg-muted/5 transition-all">
                    <TableCell className="px-6 py-4">
                        <div className="flex flex-col min-w-0">
                            <span className="font-black text-sm tracking-tight text-foreground">{s.nomeFantasia}</span>
                            <span className="text-[10px] font-bold text-muted-foreground opacity-60 truncate max-w-[200px]">{s.razaoSocial}</span>
                        </div>
                    </TableCell>
                    <TableCell className="px-6">
                        <Badge variant="outline" className="text-[9px] font-black uppercase bg-primary/5 text-primary border-primary/10 h-5">
                            <Tag size={8} className="mr-1" /> {s.categoria}
                        </Badge>
                    </TableCell>
                    <TableCell className="px-6">
                        <div className="flex flex-col text-xs font-bold text-muted-foreground">
                            <span>{s.email}</span>
                            <span className="opacity-60">{s.telefone}</span>
                        </div>
                    </TableCell>
                    <TableCell className="px-6 font-mono text-[10px] font-bold text-muted-foreground">
                        {s.cpfCnpj}
                    </TableCell>
                    <TableCell className="px-6">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity bg-background border border-primary/5 shadow-sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl border-primary/5 shadow-xl">
                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest opacity-40">Opções</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-xs font-bold" onClick={() => { setSelectedSupplier(s); setIsFormOpen(true); }}><Edit className="mr-2 h-3 w-3" /> Editar Cadastro</DropdownMenuItem>
                                <DropdownMenuItem className="text-xs font-bold text-destructive focus:text-destructive focus:bg-destructive/5" onClick={() => handleDelete(s.id)}><Trash2 className="mr-2 h-3 w-3" /> Excluir Registro</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-64 text-center">
                        <div className="flex flex-col items-center justify-center opacity-40 italic">
                            <Truck size={48} className="mb-4 text-muted-foreground" />
                            <p className="font-bold text-lg tracking-tighter">Nenhum fornecedor localizado.</p>
                            <p className="text-sm">Cadastre manualmente ou importe sua lista via CSV.</p>
                        </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <SupplierFormDialog open={isFormOpen} onOpenChange={setIsFormOpen} supplier={selectedSupplier} />
      <SupplierImportDialog open={isImportOpen} onOpenChange={setIsImportOpen} />
    </div>
  );
}
