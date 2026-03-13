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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { upsertCommissionable } from "@/app/actions/commissionActions";
import { commissionableSchema, type CommissionableSchema } from "@/app/actions/schema";
import type { Commissionable, User } from "@/lib/types";

interface CommissionableFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commissionable?: Commissionable;
  users: User[];
}

export function CommissionableFormDialog({ open, onOpenChange, commissionable, users }: CommissionableFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  
  const form = useForm<CommissionableSchema>({
    resolver: zodResolver(commissionableSchema),
    defaultValues: {
      id: undefined,
      name: "",
      type: "interno",
      userId: "",
      percentage: 0,
      fixedCost: 0,
    },
  });

  const type = form.watch("type");

  React.useEffect(() => {
    if (open) {
      if (commissionable) {
        form.reset(commissionable);
      } else {
        form.reset({ id: undefined, name: "", type: "interno", userId: "", percentage: 0, fixedCost: 0 });
      }
    }
  }, [commissionable, form, open]);

  const onSubmit = (values: CommissionableSchema) => {
    startTransition(async () => {
      const result = await upsertCommissionable(values);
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
          <DialogTitle>{commissionable ? "Editar Comissionável" : "Novo Comissionável"}</DialogTitle>
          <DialogDescription>Configure as regras de comissão para uma pessoa.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="type" render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Tipo de Origem</FormLabel>
                <FormControl>
                  <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl><RadioGroupItem value="interno" /></FormControl>
                      <FormLabel className="font-normal">Interno (Usuário)</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl><RadioGroupItem value="externo" /></FormControl>
                      <FormLabel className="font-normal">Externo</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {type === 'interno' ? (
              <FormField control={form.control} name="userId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Usuário</FormLabel>
                  <Select 
                    onValueChange={(val) => {
                      field.onChange(val);
                      const user = users.find(u => u.id === val);
                      if (user) form.setValue("name", user.name);
                    }} 
                    defaultValue={field.value}
                  >
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione um usuário" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {users.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            ) : (
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Nome da Pessoa/Entidade</FormLabel><FormControl><Input placeholder="Ex: João da Silva" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="percentage" render={({ field }) => (
                  <FormItem><FormLabel>Comissão (%)</FormLabel><FormControl><Input type="number" step="0.1" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="fixedCost" render={({ field }) => (
                  <FormItem><FormLabel>Custo Fixo (R$)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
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
