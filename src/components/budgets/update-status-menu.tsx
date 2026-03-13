"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BUDGET_STATUSES, type BudgetStatus } from "@/lib/types";
import { updateBudgetStatus } from "@/app/actions/budgetActions";

interface UpdateStatusMenuProps {
  budgetId: string;
  currentStatus: BudgetStatus;
}

export function UpdateStatusMenu({ budgetId, currentStatus }: UpdateStatusMenuProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const handleStatusUpdate = (status: BudgetStatus) => {
    startTransition(async () => {
      const result = await updateBudgetStatus(budgetId, status);
      if (result.success) {
        toast({
          title: "Sucesso!",
          description: result.message,
        });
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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Abrir menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Mudar Status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {BUDGET_STATUSES.map((status) => (
          <DropdownMenuItem
            key={status}
            disabled={status === currentStatus || isPending}
            onClick={() => handleStatusUpdate(status)}
          >
            {status}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
