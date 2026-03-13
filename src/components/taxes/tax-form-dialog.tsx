"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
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
import { upsertTax } from "@/app/actions/taxActions";
import { taxSchema, type TaxSchema } from "@/app/actions/schema";
import type { Tax } from "@/lib/types";

interface TaxFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tax?: Tax;
}

export function TaxFormDialog({ open, onOpenChange, tax }: TaxFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  
  const form = useForm<TaxSchema>({
    resolver: zodResolver(taxSchema),
    defaultValues: {
      id: undefined,
      name: "",
      percentage: 0,
    },
  });

  React.useEffect(() => {
    if (open) {
      if (tax) {
        form.reset(tax);
      } else {
        form.reset({ id: undefined, name: "", percentage: 0 });
      }
    }
  }, [tax, form, open]);

  const onSubmit = (values: TaxSchema) => {
    startTransition(async () => {
      const result = await upsertTax(values);
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
        onOpenChange(false);
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{tax ? "Editar Imposto" : "Novo Imposto"}</DialogTitle>
          <DialogDescription>Defina o nome e a alíquota do imposto.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Nome</FormLabel><FormControl><Input placeholder="Ex: ISS, ICMS" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="percentage" render={({ field }) => (
                <FormItem><FormLabel>Alíquota (%)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancelar</Button>
              <Button type="submit" disabled={isPending}>Salvar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
