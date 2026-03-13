"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteRecipe } from "@/app/actions/recipeActions";
import type { Recipe } from "@/lib/types";

interface DeleteRecipeAlertProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipe?: Recipe;
}

export function DeleteRecipeAlert({ open, onOpenChange, recipe }: DeleteRecipeAlertProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const handleConfirm = () => {
    if (!recipe) return;

    startTransition(async () => {
      const result = await deleteRecipe(recipe.id);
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
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
          <AlertDialogDescription>
            Essa ação não pode ser desfeita. Isso excluirá permanentemente a receita <span className="font-semibold">{recipe?.name}</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isPending}>
            {isPending ? "Excluindo..." : "Confirmar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
