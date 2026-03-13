"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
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
import { upsertPaymentTerm } from "@/app/actions/paymentTermActions";
import { paymentTermSchema, type PaymentTermSchema } from "@/app/actions/schema";
import type { PaymentTerm } from "@/lib/types";
import { PlusCircle, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PaymentTermFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  term?: PaymentTerm;
}

export function PaymentTermFormDialog({ open, onOpenChange, term }: PaymentTermFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  
  const form = useForm<PaymentTermSchema>({
    resolver: zodResolver(paymentTermSchema),
    defaultValues: {
      id: undefined,
      name: "",
      installments: [{ days: 30, percentage: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "installments",
  });

  React.useEffect(() => {
    if (open) {
      if (term) {
        form.reset(term);
      } else {
        form.reset({ id: undefined, name: "", installments: [{ days: 30, percentage: 0 }] });
      }
    }
  }, [term, form, open]);

  const onSubmit = (values: PaymentTermSchema) => {
    startTransition(async () => {
      const result = await upsertPaymentTerm(values);
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
        onOpenChange(false);
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  const totalPercentage = form.watch("installments")?.reduce((sum, inst) => sum + (Number(inst.percentage) || 0), 0) || 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{term ? "Editar Prazo" : "Novo Prazo"}</DialogTitle>
          <DialogDescription>Configure as condições de pagamento e acréscimos por parcela.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Nome da Condição</FormLabel><FormControl><Input placeholder="Ex: 30/60/90 dias" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Configuração de Parcelas</h3>
                    <Button type="button" variant="outline" size="sm" onClick={() => append({ days: 30, percentage: 0 })}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Parcela
                    </Button>
                </div>

                <ScrollArea className="max-h-[40vh] border rounded-md p-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">Dias</TableHead>
                                <TableHead className="w-[150px]">Acréscimo (%)</TableHead>
                                <TableHead className="text-right">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {fields.map((field, index) => (
                                <TableRow key={field.id}>
                                    <TableCell>
                                        <FormField
                                            control={form.control}
                                            name={`installments.${index}.days`}
                                            render={({ field }) => (
                                                <FormItem className="space-y-0">
                                                    <FormControl><Input type="number" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <FormField
                                            control={form.control}
                                            name={`installments.${index}.percentage`}
                                            render={({ field }) => (
                                                <FormItem className="space-y-0">
                                                    <FormControl><Input type="number" step="0.1" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button 
                                            type="button" 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={() => remove(index)}
                                            disabled={fields.length === 1}
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ScrollArea>
                <div className="flex justify-end p-2 border-t font-semibold">
                    Acréscimo Total: {totalPercentage.toFixed(2)}%
                </div>
            </div>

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
