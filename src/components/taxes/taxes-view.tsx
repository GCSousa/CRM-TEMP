"use client";

import * as React from "react";
import type { Tax, TaxGroup } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, Trash2, Edit } from "lucide-react";
import { TaxFormDialog } from "./tax-form-dialog";
import { TaxGroupFormDialog } from "./tax-group-form-dialog";
import { deleteTax, deleteTaxGroup } from "@/app/actions/taxActions";
import { useToast } from "@/hooks/use-toast";

interface TaxesViewProps {
  taxes: Tax[];
  groups: TaxGroup[];
}

export function TaxesView({ taxes, groups }: TaxesViewProps) {
  const { toast } = useToast();
  const [isTaxDialogOpen, setTaxDialogOpen] = React.useState(false);
  const [isGroupDialogOpen, setGroupDialogOpen] = React.useState(false);
  const [selectedTax, setSelectedTax] = React.useState<Tax | undefined>(undefined);
  const [selectedGroup, setSelectedGroup] = React.useState<TaxGroup | undefined>(undefined);

  const handleDeleteTax = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este imposto?")) {
      const result = await deleteTax(id);
      if (result.success) toast({ title: result.message });
    }
  };

  const handleDeleteGroup = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este grupo?")) {
      const result = await deleteTaxGroup(id);
      if (result.success) toast({ title: result.message });
    }
  };

  return (
    <Tabs defaultValue="taxes" className="w-full">
      <div className="flex justify-between items-center mb-4">
        <TabsList>
          <TabsTrigger value="taxes">Impostos Individuais</TabsTrigger>
          <TabsTrigger value="groups">Grupos de Impostos</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="taxes">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Impostos</CardTitle>
              <CardDescription>Gerencie as alíquotas individuais.</CardDescription>
            </div>
            <Button onClick={() => { setSelectedTax(undefined); setTaxDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Novo Imposto
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead className="text-right">Porcentagem</TableHead>
                  <TableHead className="text-right w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {taxes.map((tax) => (
                  <TableRow key={tax.id}>
                    <TableCell className="font-medium">{tax.name}</TableCell>
                    <TableCell className="text-right">{tax.percentage}%</TableCell>
                    <TableCell className="text-right flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedTax(tax); setTaxDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteTax(tax.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {taxes.length === 0 && <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">Nenhum imposto cadastrado.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="groups">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Grupos</CardTitle>
              <CardDescription>Agrupamentos de impostos para importação rápida.</CardDescription>
            </div>
            <Button onClick={() => { setSelectedGroup(undefined); setGroupDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Novo Grupo
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome do Grupo</TableHead>
                  <TableHead>Impostos</TableHead>
                  <TableHead className="text-right">Total (%)</TableHead>
                  <TableHead className="text-right w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.map((group) => {
                  const groupTaxes = taxes.filter(t => group.taxIds.includes(t.id));
                  const totalPercentage = groupTaxes.reduce((sum, t) => sum + t.percentage, 0);
                  return (
                    <TableRow key={group.id}>
                      <TableCell className="font-medium">{group.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {groupTaxes.map(t => t.name).join(", ")}
                      </TableCell>
                      <TableCell className="text-right">{totalPercentage.toFixed(2)}%</TableCell>
                      <TableCell className="text-right flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedGroup(group); setGroupDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteGroup(group.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {groups.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Nenhum grupo cadastrado.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TaxFormDialog open={isTaxDialogOpen} onOpenChange={setTaxDialogOpen} tax={selectedTax} />
      <TaxGroupFormDialog open={isGroupDialogOpen} onOpenChange={setGroupDialogOpen} group={selectedGroup} allTaxes={taxes} />
    </Tabs>
  );
}
