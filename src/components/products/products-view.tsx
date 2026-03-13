"use client";

import * as React from "react";
import type { Product } from "@/lib/types";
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
import { MoreHorizontal, PlusCircle, Search, Package, FileDown, FileUp } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ProductFormDialog } from "./product-form-dialog";
import { DeleteProductAlert } from "./delete-product-alert";
import { ProductImportDialog } from "./product-import-dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface ProductsViewProps {
  initialProducts: Product[];
}

export function ProductsView({ initialProducts }: ProductsViewProps) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [isImportOpen, setImportOpen] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<Product | undefined>(undefined);
  const [searchTerm, setSearchTerm] = React.useState("");

  const handleAddNew = () => {
    setSelectedProduct(undefined);
    setFormOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setFormOpen(true);
  };
  
  const handleDelete = (product: Product) => {
    setSelectedProduct(product);
    setAlertOpen(true);
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);

  const filteredProducts = initialProducts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.ncm?.includes(searchTerm) ||
    p.cfop?.includes(searchTerm)
  );

  const handleExport = () => {
    const headers = ["ID", "Nome", "Descricao", "Preco Venda", "Custo Industrial", "Unidade", "Prazo Entrega", "NCM", "CFOP"];
    const rows = filteredProducts.map(p => [
      p.id, p.name, p.description, p.price, p.cost, p.unit || "un", p.deliveryTime || "", p.ncm || "", p.cfop || ""
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "exportacao_produtos.csv");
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
                placeholder="Buscar por nome, NCM ou CFOP..."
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
              <PlusCircle className="mr-2 h-4 w-4" /> Novo Produto
            </Button>
        </div>
      </div>

      <Card className="overflow-hidden border border-primary/5 shadow-sm bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Produto & Fiscal</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-center">Unidade</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Prazo Entrega</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-right">Preço Venda</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-right">Custo Industrial</TableHead>
                  <TableHead className="text-right w-[100px] px-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <TableRow key={product.id} className="hover:bg-muted/5 transition-all group">
                      <TableCell className="px-6 py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-black text-sm tracking-tight mb-1">{product.name}</span>
                          <div className="flex items-center gap-2">
                            {product.ncm && <Badge variant="outline" className="text-[8px] h-4 uppercase opacity-60">NCM: {product.ncm}</Badge>}
                            {product.cfop && <Badge variant="outline" className="text-[8px] h-4 uppercase opacity-60">CFOP: {product.cfop}</Badge>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center px-6 font-bold text-xs text-muted-foreground">{product.unit || 'un'}</TableCell>
                      <TableCell className="px-6 text-xs font-bold text-muted-foreground whitespace-nowrap">{product.deliveryTime || 'Sob consulta'}</TableCell>
                      <TableCell className="text-right px-6 font-black text-sm text-primary whitespace-nowrap">{formatCurrency(product.price)}</TableCell>
                      <TableCell className="text-right px-6 font-bold text-sm text-muted-foreground whitespace-nowrap">{formatCurrency(product.cost)}</TableCell>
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
                            <DropdownMenuItem className="text-xs font-bold" onClick={() => handleEdit(product)}>Editar Produto</DropdownMenuItem>
                            <DropdownMenuItem className="text-xs font-bold text-destructive focus:text-destructive focus:bg-destructive/5" onClick={() => handleDelete(product)}>
                              Excluir Item
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center italic opacity-40">
                        <Package size={40} className="mb-4" />
                        <p>Nenhum produto cadastrado.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <ProductFormDialog
        open={isFormOpen}
        onOpenChange={setFormOpen}
        product={selectedProduct}
      />
      <DeleteProductAlert
        open={isAlertOpen}
        onOpenChange={setAlertOpen}
        product={selectedProduct}
      />
      <ProductImportDialog
        open={isImportOpen}
        onOpenChange={setImportOpen}
      />
    </div>
  );
}
