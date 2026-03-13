"use client";

import * as React from "react";
import type { Expense } from "@/lib/types";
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
import { MoreHorizontal, PlusCircle, Download, FileUp, Search, FileDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ExpenseFormDialog } from "./expense-form-dialog";
import { DeleteExpenseAlert } from "./delete-expense-alert";
import { ExpenseImportDialog } from "./expense-import-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface ExpensesViewProps {
  initialExpenses: Expense[];
}

export function ExpensesView({ initialExpenses }: ExpensesViewProps) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [isImportOpen, setImportOpen] = React.useState(false);
  const [selectedExpense, setSelectedExpense] = React.useState<Expense | undefined>(undefined);
  const [searchTerm, setSearchTerm] = React.useState("");

  const handleAddNew = () => {
    setSelectedExpense(undefined);
    setFormOpen(true);
  };

  const handleEdit = (expense: Expense) => {
    setSelectedExpense(expense);
    setFormOpen(true);
  };
  
  const handleDelete = (expense: Expense) => {
    setSelectedExpense(expense);
    setAlertOpen(true);
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);

  const filteredExpenses = initialExpenses.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    const headers = ["ID", "Nome", "Descricao", "Custo", "Unidade", "Derivada", "Porcentagem"];
    const rows = filteredExpenses.map(e => [
      e.id, e.name, e.description || "", e.cost, e.unit || "un", e.isDerived || false, e.percentage || ""
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "exportacao_despesas.csv");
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
                placeholder="Buscar por nome da despesa..."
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
              <PlusCircle className="mr-2 h-4 w-4" /> Nova Despesa
            </Button>
        </div>
      </div>

      <Card className="overflow-hidden border border-primary/5 shadow-sm bg-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Nome</TableHead>
                <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Descrição</TableHead>
                <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-center">Unidade</TableHead>
                <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-right">Custo / %</TableHead>
                <TableHead className="text-right w-[100px] px-6"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((expense) => (
                  <TableRow key={expense.id} className="hover:bg-muted/5 transition-all group">
                    <TableCell className="px-6 py-4 font-medium">
                        <div className="flex flex-col">
                            <span className="font-black text-sm tracking-tight">{expense.name}</span>
                            {expense.isDerived && <Badge variant="secondary" className="w-fit mt-1 text-[8px] h-4 uppercase">Derivada</Badge>}
                        </div>
                    </TableCell>
                    <TableCell className="px-6 text-muted-foreground text-xs">{expense.description}</TableCell>
                    <TableCell className="px-6 text-center font-bold text-xs text-muted-foreground">{expense.isDerived ? '-' : expense.unit}</TableCell>
                    <TableCell className="px-6 text-right font-black text-sm text-primary">
                      {expense.isDerived ? (
                        <span className="font-semibold">{expense.percentage}%</span>
                      ) : (
                        formatCurrency(expense.cost)
                      )}
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-primary/5 bg-background shadow-sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-xl border-primary/5 shadow-xl">
                          <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest opacity-40">Ações</DropdownMenuLabel>
                          <DropdownMenuItem className="text-xs font-bold" onClick={() => handleEdit(expense)}>Editar</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(expense)} className="text-xs font-bold text-destructive focus:text-destructive focus:bg-destructive/10">
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic opacity-40">
                    Nenhuma despesa encontrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <ExpenseFormDialog
        open={isFormOpen}
        onOpenChange={setFormOpen}
        expense={selectedExpense}
      />
      <DeleteExpenseAlert
        open={isAlertOpen}
        onOpenChange={setAlertOpen}
        expense={selectedExpense}
      />
      <ExpenseImportDialog
        open={isImportOpen}
        onOpenChange={setImportOpen}
      />
    </div>
  );
}
