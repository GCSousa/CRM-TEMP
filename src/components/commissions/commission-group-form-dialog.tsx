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
import { Checkbox } from "@/components/ui/checkbox";
import { upsertCommissionGroup } from "@/app/actions/commissionActions";
import { commissionGroupSchema, type CommissionGroupSchema } from "@/app/actions/schema";
import type { Commissionable, CommissionGroup } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CommissionGroupFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group?: CommissionGroup;
  allCommissionables: Commissionable[];
}

export function CommissionGroupFormDialog({ open, onOpenChange, group, allCommissionables }: CommissionGroupFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  
  const form = useForm<CommissionGroupSchema>({
    resolver: zodResolver(commissionGroupSchema),
    defaultValues: {
      id: undefined,
      name: "",
      commissionableIds: [],
    },
  });

  React.useEffect(() => {
    if (open) {
      if (group) {
        form.reset(group);
      } else {
        form.reset({ id: undefined, name: "", commissionableIds: [] });
      }
    }
  }, [group, form, open]);

  const onSubmit = (values: CommissionGroupSchema) => {
    startTransition(async () => {
      const result = await upsertCommissionGroup(values);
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{group ? "Editar Grupo de Comissões" : "Novo Grupo de Comissões"}</DialogTitle>
          <DialogDescription>Agrupe diversos comissionáveis para facilitar o uso nos orçamentos.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Nome do Grupo</FormLabel><FormControl><Input placeholder="Ex: Equipe de Vendas, Parceiros Externos" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            
            <div className="space-y-2">
                <FormLabel>Selecione os Comissionáveis</FormLabel>
                <Card>
                    <CardContent className="p-0">
                        <ScrollArea className="h-48">
                            <div className="p-4 space-y-2">
                                {allCommissionables.length > 0 ? allCommissionables.map((com) => (
                                    <FormField
                                        key={com.id}
                                        control={form.control}
                                        name="commissionableIds"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value?.includes(com.id)}
                                                        onCheckedChange={(checked) => {
                                                            const current = field.value || [];
                                                            return checked
                                                                ? field.onChange([...current, com.id])
                                                                : field.onChange(current.filter((value) => value !== com.id));
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormLabel className="font-normal cursor-pointer flex flex-col">
                                                    <span>{com.name}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                      {com.percentage}% {com.fixedCost > 0 ? `+ R$ ${com.fixedCost.toFixed(2)}` : ''}
                                                    </span>
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                )) : (
                                    <p className="text-sm text-muted-foreground">Nenhum comissionável cadastrado.</p>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
                <FormMessage>{form.formState.errors.commissionableIds?.message}</FormMessage>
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
