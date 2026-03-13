"use client";

import * as React from "react";
import type { BudgetStatus, BudgetWithDetails } from "@/lib/types";
import { BUDGET_STATUSES } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { updateBudgetStatus } from "@/app/actions/budgetActions";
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
import { cn } from "@/lib/utils";

/**
 * @fileoverview Componente de quadro Kanban para gestão de orçamentos.
 * Implementa drag and drop nativo para transição de status.
 */

interface BudgetsKanbanProps {
  budgets: BudgetWithDetails[];
}

export function BudgetsKanban({ budgets }: BudgetsKanbanProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [draggedBudget, setDraggedBudget] = React.useState<BudgetWithDetails | null>(null);
  const [targetStatus, setTargetStatus] = React.useState<BudgetStatus | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  const onDragStart = (e: React.DragEvent, budget: BudgetWithDetails) => {
    setDraggedBudget(budget);
    e.dataTransfer.setData("budgetId", budget.id);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDrop = (e: React.DragEvent, status: BudgetStatus) => {
    e.preventDefault();
    if (!draggedBudget || draggedBudget.status === status) return;

    setTargetStatus(status);
    setIsConfirmOpen(true);
  };

  const confirmStatusChange = () => {
    if (!draggedBudget || !targetStatus) return;

    startTransition(async () => {
      const result = await updateBudgetStatus(draggedBudget.id, targetStatus);
      if (result.success) {
        toast({ title: "Status atualizado!", description: `Orçamento ${draggedBudget.id} movido para ${targetStatus}.` });
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
      setDraggedBudget(null);
      setTargetStatus(null);
      setIsConfirmOpen(false);
    });
  };

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {BUDGET_STATUSES.map((status) => {
          const columnBudgets = budgets.filter((b) => b.status === status);
          const totalValue = columnBudgets.reduce((sum, b) => sum + b.value, 0);

          return (
            <div
              key={status}
              className="flex-1 min-w-[280px] max-w-[320px] flex flex-col gap-4"
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, status)}
            >
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">{status}</h3>
                  <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                    {columnBudgets.length}
                  </Badge>
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">
                  {formatCurrency(totalValue)}
                </span>
              </div>

              <div className={cn(
                "flex-1 flex flex-col gap-3 p-2 rounded-xl border-2 border-dashed border-transparent transition-colors min-h-[500px] bg-muted/30",
                "group-hover:border-primary/20 group-hover:bg-muted/50"
              )}>
                {columnBudgets.map((budget) => (
                  <Card
                    key={budget.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, budget)}
                    className={cn(
                      "cursor-grab active:cursor-grabbing hover:shadow-md transition-all border-l-4",
                      status === 'Pendente' && "border-l-yellow-500",
                      status === 'Enviado' && "border-l-blue-500",
                      status === 'Fechado' && "border-l-green-500",
                      status === 'Perdido' && "border-l-red-500",
                      status === 'Cancelado' && "border-l-gray-500"
                    )}
                  >
                    <CardHeader className="p-3 pb-0 space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[10px] font-mono text-muted-foreground">{budget.id}</span>
                        <span className="text-[10px] font-bold text-primary">{formatCurrency(budget.value)}</span>
                      </div>
                      <CardTitle className="text-xs font-bold leading-tight line-clamp-2">
                        {budget.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 pt-2">
                      <p className="text-[11px] text-muted-foreground font-medium truncate">
                        {budget.client.nomeFantasia}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary">
                            {budget.salesperson?.name.substring(0, 1)}
                          </div>
                          <span className="text-[9px] text-muted-foreground truncate max-w-[80px]">
                            {budget.salesperson?.name}
                          </span>
                        </div>
                        <span className="text-[9px] text-muted-foreground italic">
                          {new Date(budget.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {columnBudgets.length === 0 && (
                  <div className="flex-1 flex items-center justify-center text-muted-foreground/30 text-xs italic">
                    Nenhum item
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar alteração de status?</AlertDialogTitle>
            <AlertDialogDescription>
              Você está movendo o orçamento <span className="font-bold text-foreground">{draggedBudget?.title}</span> para <span className="font-bold text-primary">{targetStatus}</span>.
              {targetStatus === 'Fechado' && " Esta ação registrará o faturamento no dashboard."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setDraggedBudget(null); setTargetStatus(null); }}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStatusChange} disabled={isPending}>
              {isPending ? "Processando..." : "Confirmar Mudança"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
