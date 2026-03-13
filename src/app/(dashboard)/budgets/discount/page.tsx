"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { getDiscountSettings, updateDiscountSettings } from "@/app/actions/settingsActions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function DiscountPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [discount, setDiscount] = React.useState(0);

  React.useEffect(() => {
    getDiscountSettings().then(setDiscount);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await updateDiscountSettings(discount);
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Desconto Padrão
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Configure a porcentagem de desconto padrão aplicada aos orçamentos.
        </p>
      </div>
      <div className="mt-8 max-w-lg mx-auto">
        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Configuração de Desconto</CardTitle>
              <CardDescription>
                Este valor servirá como referência para novos orçamentos criados no sistema.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="discount">Porcentagem de Desconto (%)</Label>
                <div className="relative">
                  <Input
                    id="discount"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                    className="pr-10"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    %
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit" disabled={isPending}>
                {isPending ? "Salvando..." : "Salvar Configuração"}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>
    </main>
  );
}
