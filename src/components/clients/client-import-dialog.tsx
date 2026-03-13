"use client";

import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileDown, Upload, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { importClients } from "@/app/actions/clientActions";

interface ClientImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClientImportDialog({ open, onOpenChange }: ClientImportDialogProps) {
  const { toast } = useToast();
  const [isPending, setIsPending] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);

  const handleDownloadModel = () => {
    const headers = [
      "Razao Social", "Nome Fantasia", "CNPJ_CPF", "Inscricao Estadual", "Inscricao Municipal", 
      "Endereco", "Telefone", "Email", "Responsavel Nome", "Responsavel Cargo", 
      "Responsavel Email", "Responsavel Telefone", "Area Atuacao", "Vendedor ID", "Representante ID", "Observacoes"
    ];
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "modelo_importacao_clientes.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setIsPending(true);
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").filter(line => line.trim() !== "");
      
      const clients = lines.slice(1).map(line => {
        const values = line.split(",").map(v => v.trim());
        return {
          razaoSocial: values[0] || "",
          nomeFantasia: values[1] || "",
          cpfCnpj: values[2] || "",
          inscricaoEstadual: values[3] || "",
          inscricaoMunicipal: values[4] || "",
          endereco: values[5] || "",
          telefone: values[6] || "",
          email: values[7] || "",
          responsaveis: [{
            nome: values[8] || "",
            cargo: values[9] || "",
            email: values[10] || "",
            telefone: values[11] || "",
          }],
          areaAtuacao: values[12] || "",
          vendedorResponsavelId: values[13] || "user-1",
          representanteVinculadoId: values[14] || "",
          observacoes: values[15] || "",
        };
      }).filter(c => c.razaoSocial !== "");

      if (clients.length === 0) {
        toast({ variant: "destructive", title: "Erro", description: "O arquivo parece estar vazio ou no formato incorreto." });
        setIsPending(false);
        return;
      }

      const result = await importClients(clients as any);
      if (result.success) {
        toast({ title: "Importação Concluída", description: result.message });
        onOpenChange(false);
        setFile(null);
      } else {
        toast({ variant: "destructive", title: "Erro na Importação", description: result.message });
      }
      setIsPending(false);
    };

    reader.readAsText(file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Importar Clientes</DialogTitle>
          <DialogDescription>Importe múltiplos clientes de uma vez usando uma planilha CSV.</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-6">
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 space-y-3">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                    <CheckCircle2 size={16} /> Passo 1: Use nosso modelo
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                    Baixe o arquivo CSV de exemplo para garantir que os cabeçalhos das colunas estejam corretos antes de subir sua base.
                </p>
                <Button variant="outline" size="sm" className="w-full bg-background" onClick={handleDownloadModel}>
                    <FileDown className="mr-2 h-4 w-4" /> Baixar Modelo CSV
                </Button>
            </div>

            <div className="space-y-3">
                <div className="flex items-center gap-2 text-foreground font-bold text-sm">
                    <Upload size={16} className="text-primary" /> Passo 2: Upload do arquivo
                </div>
                <div className="border-2 border-dashed border-muted rounded-xl p-8 text-center space-y-4 hover:border-primary/40 transition-colors relative">
                    <input 
                        type="file" 
                        accept=".csv" 
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {file ? (
                        <div className="space-y-1">
                            <p className="text-sm font-black text-primary truncate px-4">{file.name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Arquivo pronto para processar</p>
                        </div>
                    ) : (
                        <div className="space-y-1 text-muted-foreground">
                            <p className="text-sm font-medium">Arraste seu CSV aqui ou clique para selecionar</p>
                            <p className="text-[10px] uppercase font-bold tracking-widest opacity-40">Máximo 2MB</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-start gap-2 p-3 bg-orange-500/5 border border-orange-500/10 rounded-lg">
                <AlertCircle size={14} className="text-orange-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-orange-700 leading-tight">
                    O sistema validará duplicidades pelo CNPJ. Se o cliente já existir, os dados serão atualizados conforme a planilha.
                </p>
            </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>Cancelar</Button>
          <Button onClick={handleImport} disabled={!file || isPending} className="px-8 font-black uppercase tracking-tighter">
            {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processando</> : "Confirmar Importação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
