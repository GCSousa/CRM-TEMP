"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";

import { upsertClient } from "@/app/actions/clientActions";
import { clientSchema, type ClientSchema } from "@/app/actions/schema";
import type { ClientWithDetails, User } from "@/lib/types";
import { Badge } from "../ui/badge";
import { X, Tag } from "lucide-react";

interface ClientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: User[];
  client?: ClientWithDetails;
}

export function ClientFormDialog({ open, onOpenChange, users, client }: ClientFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [tagInput, setTagInput] = React.useState("");
  
  const formTitle = client ? "Editar Cliente" : "Criar Novo Cliente";
  const formDescription = client ? "Atualize os detalhes do cliente abaixo." : "Preencha os detalhes para cadastrar um novo cliente na CODA AUTOMAÇÃO.";
  const formAction = client ? "Salvar Alterações" : "Criar Cliente";

  const form = useForm<ClientSchema>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      id: undefined,
      razaoSocial: "",
      nomeFantasia: "",
      cpfCnpj: "",
      inscricaoEstadual: "",
      inscricaoMunicipal: "",
      endereco: "",
      telefone: "",
      email: "",
      responsavelNome: "",
      responsavelCargo: "",
      responsavelEmail: "",
      responsavelTelefone: "",
      areaAtuacao: "",
      vendedorResponsavelId: "",
      representanteVinculadoId: "",
      observacoes: "",
      tags: [],
    },
  });

  const watchedTags = form.watch("tags") || [];

  React.useEffect(() => {
    if (client) {
      form.reset({
        id: client.id,
        razaoSocial: client.razaoSocial,
        nomeFantasia: client.nomeFantasia,
        cpfCnpj: client.cpfCnpj,
        inscricaoEstadual: client.inscricaoEstadual || "",
        inscricaoMunicipal: client.inscricaoMunicipal || "",
        endereco: client.endereco,
        telefone: client.telefone,
        email: client.email,
        responsavelNome: client.responsaveis[0]?.nome || "",
        responsavelCargo: client.responsaveis[0]?.cargo || "",
        responsavelEmail: client.responsaveis[0]?.email || "",
        responsavelTelefone: client.responsaveis[0]?.telefone || "",
        areaAtuacao: client.areaAtuacao,
        vendedorResponsavelId: client.vendedorResponsavelId,
        representanteVinculadoId: client.representanteVinculadoId,
        observacoes: client.observacoes,
        tags: client.tags || [],
      });
    } else {
      form.reset(form.formState.defaultValues);
    }
  }, [client, form, open]);

  const addTag = () => {
    const val = tagInput.trim();
    if (val && !watchedTags.includes(val)) {
      form.setValue("tags", [...watchedTags, val]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    form.setValue("tags", watchedTags.filter(t => t !== tag));
  };

  const onSubmit = (values: ClientSchema) => {
    startTransition(async () => {
      const result = await upsertClient(values);
      if (result.success) {
        toast({
          title: "Sucesso!",
          description: result.message,
        });
        onOpenChange(false);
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-screen-sm max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{formTitle}</DialogTitle>
          <DialogDescription>{formDescription}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] p-1">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4 pr-4">
            
            <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Dados da Empresa</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-md">
                    <FormField control={form.control} name="razaoSocial" render={({ field }) => (
                        <FormItem><FormLabel>Razão Social</FormLabel><FormControl><Input placeholder="Ex: Indústria CODA LTDA" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="nomeFantasia" render={({ field }) => (
                        <FormItem><FormLabel>Nome Fantasia</FormLabel><FormControl><Input placeholder="Ex: CODA AUTOMAÇÃO" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="cpfCnpj" render={({ field }) => (
                        <FormItem><FormLabel>CPF/CNPJ</FormLabel><FormControl><Input placeholder="00.000.000/0001-00" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="areaAtuacao" render={({ field }) => (
                        <FormItem><FormLabel>Área de Atuação</FormLabel><FormControl><Input placeholder="Ex: Industrial, TI, Agronegócio" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="inscricaoEstadual" render={({ field }) => (
                        <FormItem><FormLabel>Inscrição Estadual (Opcional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="inscricaoMunicipal" render={({ field }) => (
                        <FormItem><FormLabel>Inscrição Municipal (Opcional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="endereco" render={({ field }) => (
                        <FormItem className="md:col-span-2"><FormLabel>Endereço</FormLabel><FormControl><Input placeholder="Logradouro, número, bairro..." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
            </div>

            <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Etiquetas (Organização)</h3>
                <div className="border p-4 rounded-md space-y-3">
                    <div className="flex gap-2">
                        <Input 
                            placeholder="Adicionar tag (ex: VIP CODA, Estratégico)" 
                            value={tagInput} 
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        />
                        <Button type="button" variant="secondary" onClick={addTag}><Tag size={16}/></Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {watchedTags.map(tag => (
                            <Badge key={tag} className="flex items-center gap-1">
                                {tag} <X size={12} className="cursor-pointer" onClick={() => removeTag(tag)} />
                            </Badge>
                        ))}
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Responsável</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-md">
                    <FormField control={form.control} name="responsavelNome" render={({ field }) => (
                        <FormItem><FormLabel>Nome do Responsável</FormLabel><FormControl><Input placeholder="Ex: Gestor CODA" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="responsavelCargo" render={({ field }) => (
                        <FormItem><FormLabel>Cargo</FormLabel><FormControl><Input placeholder="Ex: Comprador" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="responsavelEmail" render={({ field }) => (
                        <FormItem><FormLabel>E-mail do Responsável</FormLabel><FormControl><Input type="email" placeholder="responsavel@coda.com.br" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="responsavelTelefone" render={({ field }) => (
                        <FormItem><FormLabel>Telefone do Responsável</FormLabel><FormControl><Input placeholder="(00) 00000-0000" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
            </div>

             <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Atribuição e Observações</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-md">
                    <FormField control={form.control} name="vendedorResponsavelId" render={({ field }) => (
                        <FormItem><FormLabel>Vendedor Responsável</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione um vendedor da CODA..." /></SelectTrigger></FormControl>
                            <SelectContent>{users.map(user => <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>)}</SelectContent>
                        </Select><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="representanteVinculadoId" render={({ field }) => (
                        <FormItem><FormLabel>Representante Vinculado</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Opcional..." /></SelectTrigger></FormControl>
                            <SelectContent>{users.map(user => <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>)}</SelectContent>
                        </Select><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="observacoes" render={({ field }) => (
                        <FormItem className="md:col-span-2"><FormLabel>Observações Internas (CODA)</FormLabel><FormControl><Textarea placeholder="Notas sobre negociações anteriores..." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancelar</Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Salvando..." : formAction}
              </Button>
            </DialogFooter>
          </form>
        </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
