'use client';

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
import { Textarea } from "@/components/ui/textarea";

import { upsertProduct } from "@/app/actions/productActions";
import { productSchema, type ProductSchema } from "@/app/actions/schema";
import type { Product } from "@/lib/types";
import { NativeDateInput } from "../ui/native-date-input";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
}

export function ProductFormDialog({ open, onOpenChange, product }: ProductFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const formTitle = product ? "Editar Produto" : "Criar Novo Produto";
  const formDescription = product ? "Atualize os detalhes do produto CODA." : "Cadastre um novo item de hardware ou material no catálogo da CODA AUTOMAÇÃO.";
  const formAction = product ? "Salvar Alterações" : "Criar Produto";

  const form = useForm<ProductSchema>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      id: undefined,
      name: "",
      description: "",
      price: 0,
      cost: 0,
      unit: "un",
      deliveryTime: "",
      observations: "",
      ncm: "",
      cfop: "",
      lastQuotedDate: undefined,
    },
  });

  React.useEffect(() => {
    if (open) {
      if (product) {
        form.reset({
          ...product,
          ncm: product.ncm || "",
          cfop: product.cfop || "",
          lastQuotedDate: product.lastQuotedDate,
        });
      } else {
        form.reset({
          id: undefined,
          name: "",
          description: "",
          price: 0,
          cost: 0,
          unit: "un",
          deliveryTime: "",
          observations: "",
          ncm: "",
          cfop: "",
          lastQuotedDate: undefined,
        });
      }
    }
  }, [product, form, open]);

  const onSubmit = (values: ProductSchema) => {
    startTransition(async () => {
      const result = await upsertProduct(values);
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
      <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 shrink-0 border-b bg-muted/10">
          <DialogTitle className="text-xl font-black tracking-tight">{formTitle}</DialogTitle>
          <DialogDescription className="text-xs font-medium">{formDescription}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <Form {...form}>
              <form id="product-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nome do Produto</FormLabel>
                    <FormControl><Input placeholder="Ex: CLP Industrial CODA v3" className="h-11" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid grid-cols-2 gap-4 border p-4 rounded-2xl bg-muted/20">
                  <div className="col-span-2 font-black text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Classificação Fiscal (SEFAZ)</div>
                  <FormField control={form.control} name="ncm" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold uppercase">NCM (8 dígitos)</FormLabel>
                      <FormControl><Input {...field} placeholder="Ex: 8471.30.12" className="h-10 font-mono text-sm" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="cfop" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold uppercase">CFOP (4 dígitos)</FormLabel>
                      <FormControl><Input {...field} placeholder="Ex: 5101" className="h-10 font-mono text-sm" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Preço de Venda (R$)</FormLabel>
                      <FormControl><Input type="number" step="0.01" {...field} className="h-11 font-bold text-primary" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="cost" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Custo Industrial (R$)</FormLabel>
                      <FormControl><Input type="number" step="0.01" {...field} className="h-11 font-bold" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="unit" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Unidade de Medida</FormLabel>
                      <FormControl><Input {...field} placeholder="Ex: un, m, kg" className="h-11" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="deliveryTime" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Prazo de Entrega Estimado</FormLabel>
                      <FormControl><Input {...field} placeholder="Ex: 15 dias úteis" className="h-11" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="lastQuotedDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Data da Última Cotação CODA</FormLabel>
                    <NativeDateInput
                      value={field.value}
                      onChange={(iso: string | undefined) => field.onChange(iso)}
                      className="h-11 rounded-xl"
                    />
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Especificações Técnicas</FormLabel>
                    <FormControl><Textarea placeholder="Descreva os detalhes técnicos do item para o orçamentista..." {...field} className="min-h-[100px] text-sm resize-none" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </form>
            </Form>
          </div>
        </div>

        <DialogFooter className="p-6 border-t bg-muted/10 shrink-0 flex flex-row justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending} className="font-bold rounded-xl h-11 px-6">Cancelar</Button>
          <Button type="submit" form="product-form" disabled={isPending} className="font-black uppercase tracking-tighter rounded-xl h-11 px-8 shadow-lg shadow-primary/20">
            {isPending ? "Gravando..." : formAction}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
