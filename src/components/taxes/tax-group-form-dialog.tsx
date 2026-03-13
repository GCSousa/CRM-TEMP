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
import { upsertTaxGroup } from "@/app/actions/taxActions";
import { taxGroupSchema, type TaxGroupSchema } from "@/app/actions/schema";
import type { Tax, TaxGroup } from "@/lib/types";
import { Card, CardContent } from "../ui/card";
import { ScrollArea } from "../ui/scroll-area";

interface TaxGroupFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group?: TaxGroup;
  allTaxes: Tax[];
}

export function TaxGroupFormDialog({ open, onOpenChange, group, allTaxes }: TaxGroupFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  
  const form = useForm<TaxGroupSchema>({
    resolver: zodResolver(taxGroupSchema),
    defaultValues: {
      id: undefined,
      name: "",
      taxIds: [],
    },
  });

  React.useEffect(() => {
    if (open) {
      if (group) {
        form.reset(group);
      } else {
        form.reset({ id: undefined, name: "", taxIds: [] });
      }
    }
  }, [group, form, open]);

  const onSubmit = (values: TaxGroupSchema) => {
    startTransition(async () => {
      const result = await upsertTaxGroup(values);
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
          <DialogTitle>{group ? "Editar Grupo" : "Novo Grupo de Impostos"}</DialogTitle>
          <DialogDescription>Crie um conjunto de impostos para facilitar a importação.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Nome do Grupo</FormLabel><FormControl><Input placeholder="Ex: Lucro Presumido, Simples Nacional" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            
            <div className="space-y-2">
                <FormLabel>Selecione os Impostos</FormLabel>
                <Card>
                    <CardContent className="p-0">
                        <ScrollArea className="h-48">
                            <div className="p-4 space-y-2">
                                {allTaxes.length > 0 ? allTaxes.map((tax) => (
                                    <FormField
                                        key={tax.id}
                                        control={form.control}
                                        name="taxIds"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value?.includes(tax.id)}
                                                        onCheckedChange={(checked) => {
                                                            const current = field.value || [];
                                                            return checked
                                                                ? field.onChange([...current, tax.id])
                                                                : field.onChange(current.filter((value) => value !== tax.id));
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormLabel className="font-normal cursor-pointer">
                                                    {tax.name} ({tax.percentage}%)
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                )) : (
                                    <p className="text-sm text-muted-foreground">Nenhum imposto cadastrado.</p>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
                <FormMessage>{form.formState.errors.taxIds?.message}</FormMessage>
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
