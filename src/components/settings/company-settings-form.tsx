"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { companySettingsSchema } from "@/app/actions/schema";
import { updateCompanySettings } from "@/app/actions/settingsActions";
import type { CompanySettings } from "@/lib/types";
import { TAX_REGIMES } from "@/lib/types";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldCheck, Landmark, Building, Info, Save, Mail, Phone, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * @fileoverview Formulário de dados fiscais da empresa emissora.
 * Refinado para visual premium Coffee UI e responsividade.
 */

interface CompanySettingsFormProps {
  initialData?: CompanySettings;
}

export function CompanySettingsForm({ initialData }: CompanySettingsFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const form = useForm({
    resolver: zodResolver(companySettingsSchema),
    defaultValues: initialData || {
      razaoSocial: "",
      cnpj: "",
      inscricaoEstadual: "",
      inscricaoMunicipal: "",
      endereco: "",
      email: "",
      telefone: "",
      regimeTributario: "Simples Nacional",
    },
  });

  const onSubmit = (values: any) => {
    startTransition(async () => {
      const result = await updateCompanySettings(values);
      if (result.success) {
        toast({ title: "Configurações Salvas", description: "Os dados da sua empresa foram atualizados com sucesso." });
      } else {
        toast({ variant: "destructive", title: "Erro de Validação", description: result.message });
      }
    });
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="border-none shadow-xl bg-card overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
                <div className="flex items-center gap-4 text-primary mb-2">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
                        <ShieldCheck size={28} />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-black tracking-tighter">Identidade Fiscal (Emissor)</CardTitle>
                        <CardDescription className="text-sm font-medium">
                        Configure as informações jurídicas obrigatórias para faturamento e orçamentos.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
                {/* Seção 1: Dados Jurídicos */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <Building size={16} className="text-primary" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">01. Registro Legal</h3>
                        <div className="flex-1 h-px bg-muted" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="razaoSocial" render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-[10px] font-bold uppercase tracking-wider">Razão Social</FormLabel>
                                <FormControl><Input placeholder="Ex: CODA AUTOMAÇÃO INDUSTRIAL LTDA" className="h-12 bg-muted/20 border-primary/5 focus:bg-background" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="cnpj" render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-[10px] font-bold uppercase tracking-wider">CNPJ (Somente números)</FormLabel>
                                <FormControl><Input placeholder="00.000.000/0001-00" className="h-12 bg-muted/20 border-primary/5 font-mono" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                </div>

                {/* Seção 2: Tributação */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <Landmark size={16} className="text-primary" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">02. Enquadramento Tributário</h3>
                        <div className="flex-1 h-px bg-muted" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-3xl bg-primary/5 border border-primary/10">
                        <FormField control={form.control} name="inscricaoEstadual" render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-[10px] font-bold uppercase">Inscrição Estadual</FormLabel>
                                <FormControl><Input placeholder="Isento" className="h-10 bg-background border-none shadow-sm" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="inscricaoMunicipal" render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-[10px] font-bold uppercase">Inscrição Municipal</FormLabel>
                                <FormControl><Input placeholder="Opcional" className="h-10 bg-background border-none shadow-sm" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="regimeTributario" render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-[10px] font-bold uppercase">Regime Fiscal</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger className="h-10 bg-background border-none shadow-sm font-bold"><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>{TAX_REGIMES.map(r => <SelectItem key={r} value={r} className="font-bold text-xs">{r}</SelectItem>)}</SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                </div>

                {/* Seção 3: Contato e Endereço */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <MapPin size={16} className="text-primary" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">03. Contato Corporativo</h3>
                        <div className="flex-1 h-px bg-muted" />
                    </div>
                    <FormField control={form.control} name="endereco" render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-[10px] font-bold uppercase">Endereço Completo (CEP, Logradouro, Bairro, Cidade/UF)</FormLabel>
                            <FormControl><Input className="h-12 bg-muted/20 border-primary/5" placeholder="Rua da CODA AUTOMAÇÃO, 123" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center gap-2 mb-1.5"><Mail size={12} className="text-primary/40"/><FormLabel className="text-[10px] font-bold uppercase">E-mail Financeiro</FormLabel></div>
                                <FormControl><Input type="email" placeholder="vendas@codaautomacao.com.br" className="h-12 bg-muted/20 border-primary/5" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="telefone" render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center gap-2 mb-1.5"><Phone size={12} className="text-primary/40"/><FormLabel className="text-[10px] font-bold uppercase">Telefone de Contato</FormLabel></div>
                                <FormControl><Input placeholder="(11) 4004-0000" className="h-12 bg-muted/20 border-primary/5" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                </div>
            </CardContent>
            <CardFooter className="border-t px-8 py-6 bg-muted/30 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3 text-muted-foreground">
                    <Info size={16} className="text-primary" />
                    <p className="text-[10px] font-bold leading-tight max-w-[300px]">
                        Estes dados serão injetados automaticamente no cabeçalho de todas as propostas comerciais e XMLs de faturamento da CODA AUTOMAÇÃO.
                    </p>
                </div>
                <Button type="submit" size="lg" className="w-full sm:w-auto px-12 h-14 rounded-2xl font-black uppercase tracking-tighter shadow-2xl shadow-primary/30 btn-hover-effect" disabled={isPending}>
                    {isPending ? "Gravando..." : <><Save className="mr-2 h-5 w-5" /> Salvar Configurações</>}
                </Button>
            </CardFooter>
            </Card>
        </form>
        </Form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-dashed border-2 bg-muted/10">
                <CardContent className="p-6">
                    <h4 className="text-xs font-black uppercase mb-2 flex items-center gap-2"><ShieldCheck size={14} className="text-green-600"/> Segurança de Dados</h4>
                    <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                        Seus dados fiscais são armazenados em conformidade com a LGPD e criptografados em repouso. Alterações nestes campos serão registradas no log de auditoria global da CODA AUTOMAÇÃO.
                    </p>
                </CardContent>
            </Card>
            <Card className="border-dashed border-2 bg-muted/10">
                <CardContent className="p-6">
                    <h4 className="text-xs font-black uppercase mb-2 flex items-center gap-2"><Landmark size={14} className="text-primary"/> Integração Fiscal</h4>
                    <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                        Ao utilizar o módulo de **Notas Fiscais**, o sistema validará o seu CNPJ junto à base da Receita Federal para garantir conformidade técnica.
                    </p>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
