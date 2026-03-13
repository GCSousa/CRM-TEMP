import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ListChecks, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * @fileoverview Página de integração com o TaskFlow.
 * Permite gerenciar a sincronização de tarefas e projetos.
 */

export default function TaskFlowIntegrationPage() {
  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Integração TaskFlow
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Conecte seus orçamentos fechados ao fluxo de execução de tarefas.
        </p>
      </div>

      <div className="mt-8 max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary mb-2">
              <ListChecks size={24} />
              <CardTitle>Configuração do TaskFlow</CardTitle>
            </div>
            <CardDescription>
              Sincronize automaticamente os itens de serviço com o seu gerenciador de tarefas.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-8 border-2 border-dashed rounded-lg text-center bg-muted/20">
              <Settings2 className="mx-auto h-12 w-12 text-muted-foreground opacity-20 mb-4" />
              <h2 className="text-xl font-semibold">Em Breve: Conexão TaskFlow</h2>
              <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                Estamos finalizando os drivers de sincronização para que você possa gerar quadros de execução automaticamente a partir de orçamentos fechados.
              </p>
              <Button className="mt-6" variant="outline" disabled>Configurar API Key</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}