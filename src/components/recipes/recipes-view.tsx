
"use client";

import * as React from "react";
import Link from "next/link";
import type { Product, Recipe, Service, Expense } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MoreHorizontal, PlusCircle, Share2, Copy, Edit, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { RecipeFormDialog } from "./recipe-form-dialog";
import { DeleteRecipeAlert } from "./delete-recipe-alert";
import { Badge } from "../ui/badge";
import { useToast } from "@/hooks/use-toast";

interface RecipesViewProps {
  initialRecipes: Recipe[];
  products: Product[];
  services: Service[];
  expenses: Expense[];
}

export function RecipesView({ initialRecipes, products, services, expenses }: RecipesViewProps) {
  const { toast } = useToast();
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [selectedRecipe, setSelectedRecipe] = React.useState<Recipe | undefined>(undefined);

  const handleAddNew = () => {
    setSelectedRecipe(undefined);
    setFormOpen(true);
  };

  const handleEdit = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setFormOpen(true);
  };
  
  const handleDelete = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setAlertOpen(true);
  };

  const handleShare = (id: string) => {
    const url = `${window.location.origin}/share/recipes/${id}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link de Receita Copiado!",
      description: "O link de conferência técnica foi copiado com sucesso.",
    });
  };

  return (
    <>
      <div className="flex items-center justify-end">
        <Button onClick={handleAddNew} size="lg" className="rounded-xl font-black uppercase tracking-tighter shadow-lg btn-hover-effect">
          <PlusCircle className="mr-2 h-4 w-4" />
          Nova Receita
        </Button>
      </div>
      <Card className="mt-6 border border-primary/5 shadow-sm overflow-hidden bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nome da Receita</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Descrição</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Nº de Itens</TableHead>
                  <TableHead className="text-right w-[120px] px-6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialRecipes.length > 0 ? (
                  initialRecipes.map((recipe) => (
                    <TableRow key={recipe.id} className="hover:bg-muted/5 transition-all group">
                      <TableCell className="px-6 py-4 font-black text-sm tracking-tight text-primary">{recipe.name}</TableCell>
                      <TableCell className="px-6 text-muted-foreground text-xs font-medium max-w-sm truncate">{recipe.description || 'Sem descrição.'}</TableCell>
                      <TableCell className="px-6 text-center">
                        <Badge variant="secondary" className="text-[10px] font-bold bg-primary/5 text-primary border-primary/10">
                          {recipe.items.length} {recipe.items.length === 1 ? 'item' : 'itens'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right px-6">
                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0 border border-primary/5 bg-background shadow-sm rounded-lg">
                                <Share2 className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl border-primary/5 shadow-xl">
                              <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest opacity-40">Compartilhar</DropdownMenuLabel>
                              <DropdownMenuItem className="text-xs font-bold" onClick={() => handleShare(recipe.id)}>
                                <Copy size={14} className="mr-2" /> Copiar Link Técnico
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild className="text-xs font-bold">
                                <Link href={`/share/recipes/${recipe.id}`} target="_blank">
                                  <Share2 size={14} className="mr-2" /> Abrir Externamente
                                </Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0 border border-primary/5 bg-background shadow-sm rounded-lg">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl border-primary/5 shadow-xl">
                              <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest opacity-40">Ações</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-xs font-bold" onClick={() => handleEdit(recipe)}>
                                <Edit size={14} className="mr-2" /> Editar Receita
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDelete(recipe)} className="text-xs font-bold text-destructive focus:text-destructive focus:bg-destructive/10">
                                <Trash2 size={14} className="mr-2" /> Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center text-muted-foreground opacity-40 italic">
                      Nenhuma receita cadastrada.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <RecipeFormDialog
        open={isFormOpen}
        onOpenChange={setFormOpen}
        recipe={selectedRecipe}
        products={products}
        services={services}
        expenses={expenses}
      />
      <DeleteRecipeAlert
        open={isAlertOpen}
        onOpenChange={setAlertOpen}
        recipe={selectedRecipe}
      />
    </>
  );
}
