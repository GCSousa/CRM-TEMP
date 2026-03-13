"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

import { upsertExpense } from "@/app/actions/expenseActions";
import { expenseSchema, type ExpenseSchema } from "@/app/actions/schema";
import type { Expense } from "@/lib/types";

interface ExpenseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: Expense;
}

export function ExpenseFormDialog({ open, onOpenChange, expense }: ExpenseFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  
  const formTitle = expense ? "Editar Despesa" : "Criar Nova Despesa";
  const formDescription = expense ? "Atualize os detalhes da despesa operacional." : "Cadastre uma nova despesa fixa ou variável da CODA AUTOMAÇÃO.";
  const formAction = expense ? "Salvar Alterações" : "Criar Despesa";

  const form = useForm<ExpenseSchema>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      id: undefined,
      name: "",
      description: "",
      cost: 0,
      unit: "un",
      isDerived: false,
      percentage: undefined,
    },
  });

  const isDerived = useWatch({ control: form.control, name: "isDerived" });

  React.useEffect(() => {
    if (expense) {
      form.reset({
        ...expense,
        isDerived: expense.isDerived || false,
        percentage: expense.percentage,
      });
    } else {
      form.reset(form.formState.defaultValues);
    }
  }, [expense, form, open]);

  const onSubmit = (values: ExpenseSchema) => {
    startTransition(async () => {
      const result = await upsertExpense(values);
      if (result.success) {
        toast({
          title: "Sucesso!",
          description: result.message,
        });
        onOpenChange(false);
      } else {
        toast({
          variant: "destructive",
          title: "Erro",
          description: result.message,
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{formTitle}</DialogTitle>
          <DialogDescription>{formDescription}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Nome da Despesa</FormLabel><FormControl><Input placeholder="Ex: Frete Industrial CODA" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            
            <FormField control={form.control} name="isDerived" render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-muted/50">
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>Despesa Derivada (%)</FormLabel>
                        <p className="text-xs text-muted-foreground">
                            O valor será calculado como porcentagem sobre o total de produtos da CODA.
                        </p>
                    </div>
                </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4">
                {isDerived ? (
                    <FormField control={form.control} name="percentage" render={({ field }) => (
                        <FormItem><FormLabel>Porcentagem (%)</FormLabel><FormControl><Input type="number" step="0.1" placeholder="Ex: 5" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>
                    )} />
                ) : (
                    <FormField control={form.control} name="cost" render={({ field }) => (
                        <FormItem><FormLabel>Custo (R$)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                )}
                <FormField control={form.control} name="unit" render={({ field }) => (
                    <FormItem><FormLabel>Unidade</FormLabel><FormControl><Input {...field} placeholder="Ex: km, dia, un" disabled={isDerived} /></FormControl><FormMessage /></FormItem>
                )} />
            </div>
            
            <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Descrição</FormLabel><FormControl><Textarea placeholder="Notas sobre a origem da despesa na CODA AUTOMAÇÃO..." {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancelar</Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Salvando..." : formAction}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
