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
import { deletePaymentTerm } from "@/app/actions/paymentTermActions";
import type { PaymentTerm } from "@/lib/types";

interface DeletePaymentTermAlertProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  term?: PaymentTerm;
}

export function DeletePaymentTermAlert({ open, onOpenChange, term }: DeletePaymentTermAlertProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const handleConfirm = () => {
    if (!term) return;

    startTransition(async () => {
      const result = await deletePaymentTerm(term.id);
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
          <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
          <AlertDialogDescription>
            Essa ação não pode ser desfeita. Isso excluirá permanentemente o prazo <span className="font-semibold">{term?.name}</span>.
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
