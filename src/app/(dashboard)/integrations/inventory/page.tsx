import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Boxes, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * @fileoverview Página de integração com sistemas de Inventário/Estoque.
 */

export default function InventoryIntegrationPage() {
  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Integração de Estoque (Inventory)
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie a baixa automática de materiais e produtos em estoque.
        </p>
      </div>

      <div className="mt-8 max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary mb-2">
              <Boxes size={24} />
              <CardTitle>Conexão com ERP de Estoque</CardTitle>
            </div>
            <CardDescription>
              Mantenha seu inventário atualizado com base nos orçamentos aprovados.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-8 border-2 border-dashed rounded-lg text-center bg-muted/20">
              <Settings2 className="mx-auto h-12 w-12 text-muted-foreground opacity-20 mb-4" />
              <h2 className="text-xl font-semibold">Em Breve: Sincronização de Materiais</h2>
              <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                Esta funcionalidade permitirá que o sistema verifique a disponibilidade de itens em tempo real durante a criação do orçamento.
              </p>
              <Button className="mt-6" variant="outline" disabled>Vincular Depósito</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}