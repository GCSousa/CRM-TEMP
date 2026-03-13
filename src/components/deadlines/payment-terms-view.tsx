"use client";

import * as React from "react";
import type { PaymentTerm } from "@/lib/types";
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
import { PlusCircle, Trash2, Edit, Calendar } from "lucide-react";
import { PaymentTermFormDialog } from "./payment-term-form-dialog";
import { DeletePaymentTermAlert } from "./delete-payment-term-alert";
import { Badge } from "@/components/ui/badge";

interface PaymentTermsViewProps {
  terms: PaymentTerm[];
}

export function PaymentTermsView({ terms }: PaymentTermsViewProps) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [selectedTerm, setSelectedTerm] = React.useState<PaymentTerm | undefined>(undefined);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Prazos e Condições</CardTitle>
          <CardDescription>Gerencie as condições de pagamento e seus respectivos custos financeiros individuais.</CardDescription>
        </div>
        <Button onClick={() => { setSelectedTerm(undefined); setFormOpen(true); }}>
          <PlusCircle className="mr-2 h-4 w-4" /> Novo Prazo
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Parcelas e Crescimento</TableHead>
              <TableHead className="text-right">Acréscimo Total</TableHead>
              <TableHead className="text-right w-[100px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {terms.map((term) => {
              const totalPercentage = term.installments.reduce((sum, i) => sum + i.percentage, 0);
              return (
                <TableRow key={term.id}>
                  <TableCell className="font-medium align-top py-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-primary"/>
                      {term.name}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex flex-col gap-2">
                      {term.installments.map((inst, idx) => (
                        <div key={idx} className="flex items-center gap-4 text-sm border-b border-muted/50 pb-1 last:border-0">
                          <span className="w-16 font-semibold">{inst.days} dias</span>
                          <Badge variant="outline" className="text-orange-600">
                            +{inst.percentage}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-bold text-orange-600 align-top py-4">
                    {totalPercentage.toFixed(2)}%
                  </TableCell>
                  <TableCell className="text-right flex gap-2 justify-end align-top py-4">
                    <Button variant="ghost" size="icon" onClick={() => { setSelectedTerm(term); setFormOpen(true); }}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => { setSelectedTerm(term); setAlertOpen(true); }} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {terms.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  Nenhum prazo cadastrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <PaymentTermFormDialog open={isFormOpen} onOpenChange={setFormOpen} term={selectedTerm} />
      <DeletePaymentTermAlert open={isAlertOpen} onOpenChange={setAlertOpen} term={selectedTerm} />
    </Card>
  );
}
