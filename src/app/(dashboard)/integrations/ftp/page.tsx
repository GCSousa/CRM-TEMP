import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { FolderPlus, Settings2, ShieldCheck, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * @fileoverview Página de integração FTP para criação de pastas em rede.
 * Permite configurar o servidor onde as pastas de projeto serão criadas automaticamente.
 */

export default function FTPIntegrationPage() {
  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Gestão de Pastas (FTP / Rede)
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Configure a criação automática de diretórios para novos orçamentos e projetos.
        </p>
      </div>

      <div className="mt-8 max-w-3xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary mb-2">
              <Server size={24} />
              <CardTitle>Conexão com Servidor de Arquivos</CardTitle>
            </div>
            <CardDescription>
              O sistema criará uma estrutura de pastas (ex: CLIENTE/ANO/PROPOSTA) automaticamente após o fechamento do orçamento.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="host">Host / IP do Servidor</Label>
                    <Input id="host" placeholder="ftp.suaempresa.com.br" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="port">Porta</Label>
                    <Input id="port" placeholder="21" defaultValue="21" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="user">Usuário</Label>
                    <Input id="user" placeholder="admin_crm" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="pass">Senha</Label>
                    <Input id="pass" type="password" placeholder="••••••••" />
                </div>
            </div>
            <div className="space-y-2 pt-2">
                <Label htmlFor="root-path">Caminho Base (Root Path)</Label>
                <Input id="root-path" placeholder="/PROJETOS/ORCAMENTOS_CRM/" />
            </div>
          </CardContent>
          <CardFooter className="border-t px-6 py-4 flex justify-between items-center bg-muted/10">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
                <ShieldCheck size={12} className="text-green-600" /> Suporta FTP, SFTP e SMB.
            </p>
            <Button>Testar Conexão e Salvar</Button>
          </CardFooter>
        </Card>

        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
                <FolderPlus size={16} className="text-primary"/> 
                Estrutura de Pastas Sugerida
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs font-mono text-muted-foreground bg-muted/20 p-4 rounded mx-6 mb-6">
            /RAIZ_PROJETOS<br/>
            &nbsp; └── [NOME_DO_CLIENTE]<br/>
            &nbsp; &nbsp; &nbsp; &nbsp; └── [ANO]<br/>
            &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; └── [OS_NUMERO] - [TITULO_PROPOSTA]<br/>
            &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; ├── DOCUMENTOS_FISCAIS<br/>
            &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; ├── DESENHOS_TECNICOS<br/>
            &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; └── FOTOS_CAMPO
          </CardContent>
        </Card>
      </div>
    </main>
  );
}