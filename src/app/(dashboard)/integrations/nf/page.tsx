import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileCode, Settings2, Globe, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * @fileoverview Página de integração técnica com APIs de Nota Fiscal.
 * Permite configurar chaves de API para emissão automática.
 */

export default function NFIntegrationPage() {
  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Integração de Notas Fiscais
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Conecte seu CRM a provedores de mensageria fiscal para emissão automatizada de NF-e e NFS-e.
        </p>
      </div>

      <div className="mt-8 max-w-4xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-green-50/50 border-green-100">
                <CardHeader className="p-4">
                    <CardTitle className="text-xs text-green-700 uppercase">Status do Serviço</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                    <div className="text-2xl font-bold text-green-600 flex items-center gap-2">
                        <Zap size={20} /> Online
                    </div>
                </CardContent>
            </Card>
            <Card className="bg-blue-50/50 border-blue-100">
                <CardHeader className="p-4">
                    <CardTitle className="text-xs text-blue-700 uppercase">Notas Emitidas (Mês)</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                    <div className="text-2xl font-bold text-blue-600">142</div>
                </CardContent>
            </Card>
            <Card className="bg-yellow-50/50 border-yellow-100">
                <CardHeader className="p-4">
                    <CardTitle className="text-xs text-yellow-700 uppercase">Modo de Operação</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                    <div className="text-2xl font-bold text-yellow-600 uppercase">Sandbox</div>
                </CardContent>
            </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary mb-2">
              <FileCode size={24} />
              <CardTitle>Configuração da API Provedora</CardTitle>
            </div>
            <CardDescription>
              Insira as credenciais do seu provedor (Focus NFe, PlugNotas ou Tecnospeed).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="api-token">Token da API (Produção)</Label>
                    <Input id="api-token" type="password" placeholder="api_prod_..." />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="api-sandbox">Token de Testes (Sandbox)</Label>
                    <Input id="api-sandbox" type="password" placeholder="api_test_..." />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="webhook-url">URL de Webhook (Retorno da SEFAZ)</Label>
                    <Input id="webhook-url" placeholder="https://seu-dominio.com/api/webhooks/nf" />
                    <p className="text-[10px] text-muted-foreground mt-1">Este endpoint será chamado pelo provedor assim que a nota for autorizada ou rejeitada.</p>
                </div>
            </div>
          </CardContent>
          <div className="border-t px-6 py-4 flex justify-between items-center bg-muted/5">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
                <ShieldCheck size={12} className="text-primary" /> Comunicação via TLS 1.2
            </p>
            <div className="flex gap-2">
                <Button variant="outline">Testar Conexão</Button>
                <Button>Salvar Alterações</Button>
            </div>
          </div>
        </Card>

        <Card className="border-dashed border-2">
            <CardContent className="p-6">
                <h3 className="font-semibold mb-2">Dica de Integração</h3>
                <p className="text-sm text-muted-foreground">
                    Ao utilizar o modo <strong>Sandbox</strong>, nenhuma nota terá valor fiscal. Recomendamos emitir ao menos 5 notas de teste em ambiente de homologação antes de virar a chave para produção.
                </p>
            </CardContent>
        </Card>
      </div>
    </main>
  );
}
