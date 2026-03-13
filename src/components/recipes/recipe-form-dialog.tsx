"use client";

import * as React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Trash2, Package, Wrench, Wallet } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";

import { upsertRecipe } from "@/app/actions/recipeActions";
import { recipeSchema, type RecipeSchema } from "@/app/actions/schema";
import { RECIPE_ITEM_TYPES, type Product, type Recipe, type Service, type Expense } from "@/lib/types";

interface RecipeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipe?: Recipe;
  products: Product[];
  services: Service[];
  expenses: Expense[];
}

export function RecipeFormDialog({ open, onOpenChange, recipe, products, services, expenses }: RecipeFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  
  const formTitle = recipe ? "Editar Template de Receita" : "Novo Template de Receita";
  const formDescription = "Receitas são conjuntos pré-definidos de itens que podem ser importados rapidamente em novos orçamentos.";

  const form = useForm<RecipeSchema>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      id: undefined,
      name: "",
      description: "",
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedItems = form.watch("items") || [];

  React.useEffect(() => {
    if (open) {
      if (recipe) {
        form.reset(recipe);
      } else {
        form.reset({ id: undefined, name: "", description: "", items: [] });
      }
    }
  }, [recipe, form, open]);

  const onSubmit = (values: RecipeSchema) => {
    startTransition(async () => {
      const result = await upsertRecipe(values);
      if (result.success) {
        toast({ title: "Template Salvo", description: "A receita agora pode ser usada em novos orçamentos." });
        onOpenChange(false);
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  const getItemList = (type: string) => {
    switch (type) {
      case 'Produto': return products;
      case 'Serviço': return services;
      case 'Despesa': return expenses;
      default: return [];
    }
  };

  const getIcon = (type: string) => {
      if (type === 'Produto') return <Package size={12} className="text-blue-500" />;
      if (type === 'Serviço') return <Wrench size={12} className="text-orange-500" />;
      return <Wallet size={12} className="text-green-500" />;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-8 bg-muted/30 border-b">
          <DialogTitle className="text-2xl font-black tracking-tighter">{formTitle}</DialogTitle>
          <DialogDescription className="font-medium">{formDescription}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-200px)]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nome da Receita (Ex: Kit Manutenção 50h)</FormLabel><FormControl><Input {...field} className="h-12 border-primary/10" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Notas Técnicas do Template</FormLabel><FormControl><Input {...field} className="h-12 border-primary/10" /></FormControl><FormMessage /></FormItem>
                  )} />
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Composição da Receita</h3>
                    <Button type="button" size="sm" variant="outline" className="h-8 rounded-full border-primary/20 text-primary" onClick={() => append({ id: `new-${Date.now()}`, itemType: "Produto", itemId: "", quantity: 1 })}>
                        <PlusCircle className="mr-2 h-3.5 w-3.5"/>Adicionar Item
                    </Button>
                </div>
                
                <Card className="border-primary/5 shadow-sm">
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader className="bg-muted/20">
                        <TableRow>
                          <TableHead className="w-[180px] text-[10px] font-black uppercase">Origem</TableHead>
                          <TableHead className="text-[10px] font-black uppercase">Item Selecionado</TableHead>
                          <TableHead className="w-[120px] text-center text-[10px] font-black uppercase">Qtd. Base</TableHead>
                          <TableHead className="w-12"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fields.map((field, index) => {
                          const itemType = watchedItems[index]?.itemType;
                          const itemList = getItemList(itemType);
                          
                          return (
                            <TableRow key={field.id} className="hover:bg-muted/5 transition-colors">
                              <TableCell className="py-3">
                                <Controller control={form.control} name={`items.${index}.itemType`} render={({ field }) => (
                                    <Select onValueChange={(value) => {
                                        field.onChange(value);
                                        form.setValue(`items.${index}.itemId`, "");
                                    }} defaultValue={field.value}>
                                      <FormControl><SelectTrigger className="h-9 border-none bg-muted/30 focus:ring-0"><SelectValue/></SelectTrigger></FormControl>
                                      <SelectContent>{RECIPE_ITEM_TYPES.map(type => <SelectItem key={type} value={type} className="text-xs">{type}</SelectItem>)}</SelectContent>
                                    </Select>
                                )}/>
                              </TableCell>
                              <TableCell className="py-3">
                                <Controller control={form.control} name={`items.${index}.itemId`} render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                      <FormControl><SelectTrigger className="h-9 border-none bg-primary/5 focus:ring-0 font-bold"><SelectValue placeholder="Escolha um item..."/></SelectTrigger></FormControl>
                                      <SelectContent>
                                          {itemList.map(item => (
                                              <SelectItem key={item.id} value={item.id} className="text-xs">
                                                  <div className="flex items-center gap-2">{getIcon(itemType)} {item.name}</div>
                                              </SelectItem>
                                          ))}
                                      </SelectContent>
                                    </Select>
                                )}/>
                              </TableCell>
                              <TableCell className="py-3">
                                <Input type="number" {...form.register(`items.${index}.quantity`)} className="h-9 text-center border-none bg-muted/30 focus:ring-0" />
                              </TableCell>
                              <TableCell className="py-3 pr-6">
                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="h-8 w-8 hover:text-destructive"><Trash2 size={14} /></Button>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                        {fields.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="h-32 text-center text-muted-foreground italic text-xs">
                                    Nenhum componente adicionado a esta receita.
                                </TableCell>
                            </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            </form>
          </Form>
        </ScrollArea>
        <DialogFooter className="p-8 bg-muted/30 border-t">
            <div className="flex w-full justify-between items-center">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{fields.length} itens na composição</p>
                <div className="flex gap-3">
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending} className="font-bold">Cancelar</Button>
                    <Button type="submit" onClick={form.handleSubmit(onSubmit)} disabled={isPending} className="px-10 font-bold shadow-lg shadow-primary/20">
                        {isPending ? "Salvando..." : "Salvar Template"}
                    </Button>
                </div>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
