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
import { deleteContactHistory } from "@/app/actions/contactHistoryActions";

interface DeleteHistoryAlertProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  historyId?: string;
}

export function DeleteHistoryAlert({ open, onOpenChange, historyId }: DeleteHistoryAlertProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const handleConfirm = () => {
    if (!historyId) return;

    startTransition(async () => {
      const result = await deleteContactHistory(historyId);
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
        onOpenChange(false);
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };
  
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir registro de contato?</AlertDialogTitle>
          <AlertDialogDescription>Essa ação não pode ser desfeita. O histórico de interação será removido permanentemente.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isPending} className="bg-destructive hover:bg-destructive/90">
            {isPending ? "Excluindo..." : "Excluir Registro"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
