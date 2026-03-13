import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { BellRing, MessageSquare, Mail, Zap, ShieldCheck, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/**
 * @fileoverview Página de integração de Notificações Externas.
 * Permite configurar envios para WhatsApp, E-mail e Webhooks de eventos do sistema.
 */

export default function NotificationsIntegrationPage() {
  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Integração de Notificações
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Configure canais externos para receber alertas críticos e atualizações de vendas.
        </p>
      </div>

      <div className="mt-8 max-w-4xl mx-auto space-y-8">
        {/* WhatsApp Integration */}
        <Card className="border-primary/5 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/10 rounded-lg text-green-600">
                        <MessageSquare size={20} />
                    </div>
                    <div>
                        <CardTitle className="text-lg">WhatsApp Business API</CardTitle>
                        <CardDescription>Envie avisos de cobrança e orçamentos via WhatsApp.</CardDescription>
                    </div>
                </div>
                <Switch />
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="wa-token">Token de Acesso (API)</Label>
                    <Input id="wa-token" type="password" placeholder="EAABw..." />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="wa-phone">ID do Telefone</Label>
                    <Input id="wa-phone" placeholder="1029384756..." />
                </div>
            </div>
            <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-lg">
                <p className="text-xs text-blue-700 leading-relaxed">
                    <strong>Dica:</strong> Utilize templates aprovados pela Meta para evitar bloqueios. O sistema detectará automaticamente atrasos de faturamento e sugerirá o envio.
                </p>
            </div>
          </CardContent>
          <CardFooter className="border-t bg-muted/5 flex justify-end px-6 py-3">
            <Button variant="outline" size="sm">Validar Conexão</Button>
          </CardFooter>
        </Card>

        {/* Webhooks / Slack */}
        <Card className="border-primary/5 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg text-purple-600">
                    <Zap size={20} />
                </div>
                <div>
                    <CardTitle className="text-lg">Webhooks e Automações</CardTitle>
                    <CardDescription>Integre com Slack, Discord ou n8n para eventos em tempo real.</CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/20 transition-colors">
                    <div className="space-y-0.5">
                        <Label className="text-sm font-bold">Novo Orçamento Criado</Label>
                        <p className="text-[10px] text-muted-foreground">Dispara um evento quando um novo rascunho é salvo.</p>
                    </div>
                    <Input className="max-w-[300px] h-8 text-xs" placeholder="https://webhook.site/..." />
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/20 transition-colors">
                    <div className="space-y-0.5">
                        <Label className="text-sm font-bold">Orçamento Fechado (Venda)</Label>
                        <p className="text-[10px] text-muted-foreground">Notifica canais de vendas sobre o sucesso do fechamento.</p>
                    </div>
                    <Input className="max-w-[300px] h-8 text-xs" placeholder="https://hooks.slack.com/services/..." />
                </div>
            </div>
          </CardContent>
        </Card>

        {/* Email Central */}
        <Card className="border-primary/5 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-500/10 rounded-lg text-orange-600">
                    <Mail size={20} />
                </div>
                <div>
                    <CardTitle className="text-lg">Servidor de E-mail (SMTP)</CardTitle>
                    <CardDescription>Configure o servidor para envio de propostas em PDF.</CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Label>Host SMTP</Label>
                    <Input placeholder="smtp.gmail.com" />
                </div>
                <div className="space-y-2">
                    <Label>Porta</Label>
                    <Input placeholder="587" />
                </div>
                <div className="space-y-2">
                    <Label>Autenticação</Label>
                    <Input type="password" placeholder="••••••••" />
                </div>
            </div>
          </CardContent>
          <CardFooter className="border-t bg-muted/5 flex justify-between items-center px-6 py-4">
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                <ShieldCheck size={12} className="text-green-600" /> Criptografia TLS ativada por padrão.
            </p>
            <Button>Salvar Notificações</Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}