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
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { upsertContactHistory } from "@/app/actions/contactHistoryActions";
import { contactHistorySchema, type ContactHistorySchema } from "@/app/actions/schema";
import { CONTACT_TYPES, type ContactHistory, type Client } from "@/lib/types";
import { NativeDateInput } from "../ui/native-date-input";
import { Checkbox } from "../ui/checkbox";


interface HistoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  history?: ContactHistory;
  clients: Client[];
}

export function HistoryFormDialog({ open, onOpenChange, history, clients }: HistoryFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<ContactHistorySchema>({
    resolver: zodResolver(contactHistorySchema),
    defaultValues: {
      id: undefined,
      clientId: "",
      contactedPerson: "",
      type: "WhatsApp",
      subject: "",
      contactDate: new Date().toISOString(),
      followUpDate: "",
      isResolved: false,
    },
  });

  // Função auxiliar para converter string ISO em Date de forma segura
  const parseDate = (dateStr?: string | null) => {
    if (!dateStr) return undefined;
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? undefined : date;
  };

  React.useEffect(() => {
    if (open) {
      if (history) {
        form.reset({
          ...history,
          type: history.type as "WhatsApp" | "E-mail" | "Telefone" | "Visita Técnica" | "Outros",
          followUpDate: history.followUpDate || "",
        });
      } else {
        form.reset({
          id: undefined,
          clientId: "",
          contactedPerson: "",
          type: "WhatsApp",
          subject: "",
          contactDate: new Date().toISOString(),
          followUpDate: "",
          isResolved: false,
        });
      }
    }
  }, [history, form, open]);

  const onSubmit = (values: ContactHistorySchema) => {
    startTransition(async () => {
      const result = await upsertContactHistory(values);
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
        onOpenChange(false);
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0 border-none shadow-2xl">
        <DialogHeader className="p-6 border-b bg-muted/30 shrink-0">
          <DialogTitle className="text-xl font-black tracking-tight">{history ? "Editar Interação" : "Nova Interação"}</DialogTitle>
          <DialogDescription className="text-xs font-medium">Documente o contato e agende o próximo passo.</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <Form {...form}>
            <form id="history-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField control={form.control} name="clientId" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cliente</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 border-primary/10">
                        <SelectValue placeholder="Selecione o cliente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients.map(c => <SelectItem key={c.id} value={c.id} className="font-bold text-xs">{c.nomeFantasia}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="contactedPerson" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Pessoa Contatada</FormLabel>
                    <FormControl><Input placeholder="Ex: Gestor CODA" className="h-11" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="type" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tipo</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl><SelectTrigger className="h-11"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {CONTACT_TYPES.map(t => <SelectItem key={t} value={t} className="font-bold text-xs">{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="contactDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Data do Contato</FormLabel>
                    <NativeDateInput
                      value={field.value}
                      onChange={(iso: string | undefined) => field.onChange(iso || new Date().toISOString())}
                      className="h-11 border-primary/10"
                    />
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="followUpDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Follow-up (Opcional)</FormLabel>
                    <NativeDateInput
                      value={field.value || ""}
                      onChange={(iso: string | undefined) => field.onChange(iso || "")}
                      placeholder="DD/MM/AAAA"
                      className="h-11 border-orange-200"
                    />
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="subject" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Assunto</FormLabel>
                  <FormControl><Textarea placeholder="Resumo do contato..." className="min-h-[100px] resize-none" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {history && (
                <FormField control={form.control} name="isResolved" render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-2xl border p-4 bg-green-50/30">
                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="font-black uppercase text-[10px] text-green-700">Resolvido</FormLabel>
                      <p className="text-[10px] text-green-600/70">Remove alertas de atraso.</p>
                    </div>
                  </FormItem>
                )} />
              )}
            </form>
          </Form>
        </div>

        <DialogFooter className="p-6 border-t bg-muted/30 shrink-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending} className="font-bold rounded-xl h-11">Cancelar</Button>
          <Button type="submit" form="history-form" disabled={isPending} className="font-black uppercase tracking-tighter rounded-xl h-11 px-8 shadow-lg">
            {isPending ? "Salvando..." : "Salvar Registro"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
