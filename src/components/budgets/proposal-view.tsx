"use client";

import * as React from "react";
import type { BudgetWithDetails, CompanySettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Printer, Mail, ChevronLeft, Calendar, User, Phone, MapPin, BadgeCheck, ShieldCheck, Download } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface ProposalViewProps {
  budget: BudgetWithDetails;
  company?: CompanySettings;
}

export function ProposalView({ budget, company }: ProposalViewProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Intl.DateTimeFormat("pt-BR").format(new Date(dateString));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = () => {
    const subject = encodeURIComponent(`Proposta Comercial ${budget.os} - ${company?.razaoSocial || 'CODA'}`);
    const body = encodeURIComponent(`Olá ${budget.client.nomeFantasia},\n\nSegue em anexo a proposta comercial ${budget.os} referente ao projeto "${budget.title}".\n\nFicamos à disposição para dúvidas.\n\nAtenciosamente,\n${budget.salesperson?.name}\n${company?.razaoSocial || 'CODA'}`);
    window.location.href = `mailto:${budget.client.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-muted/30 p-4 sm:p-8 print:p-0 print:bg-white transition-colors duration-500">
      {/* Barra de Ferramentas Flutuante (Escondida na Impressão) */}
      <div className="max-w-5xl mx-auto mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden animate-in fade-in slide-in-from-top-4 duration-700">
        <Button asChild variant="ghost" size="sm" className="font-bold hover:bg-background">
          <Link href="/budgets">
            <ChevronLeft className="mr-2 h-4 w-4" /> Voltar para Orçamentos
          </Link>
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" size="lg" onClick={handleSendEmail} className="rounded-xl font-bold shadow-sm bg-background border-primary/10">
            <Mail className="mr-2 h-4 w-4" /> Enviar por E-mail
          </Button>
          <Button size="lg" onClick={handlePrint} className="rounded-xl font-black uppercase tracking-tighter shadow-lg shadow-primary/20">
            <Printer className="mr-2 h-4 w-4" /> Imprimir / Gerar PDF
          </Button>
        </div>
      </div>

      {/* Documento Estilizado (A4 Aspect Ratio) */}
      <div className="max-w-5xl mx-auto bg-white shadow-[0_0_50px_rgba(0,0,0,0.05)] border border-primary/5 p-8 sm:p-16 print:shadow-none print:border-none print:p-0 min-h-[29.7cm] flex flex-col relative overflow-hidden">
        
        {/* Marca d'água decorativa (Print Only) */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl print:opacity-20 pointer-events-none" />

        {/* Cabeçalho do Documento */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-10 border-b-2 border-primary/10 pb-10 mb-10 relative z-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                    <ShieldCheck className="text-primary-foreground h-7 w-7" />
                </div>
                <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase">{company?.razaoSocial.split(' ')[0] || "CODA"}</h1>
            </div>
            <div className="text-[11px] space-y-1.5 font-medium leading-relaxed max-w-sm">
              <p className="font-black text-primary uppercase tracking-widest">{company?.razaoSocial || "NOME DA EMPRESA LTDA"}</p>
              <div className="flex items-center gap-2 text-muted-foreground"><MapPin size={12} className="text-primary" /> {company?.endereco || "Endereço não configurado"}</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Phone size={12} className="text-primary" /> {company?.telefone || "(00) 0000-0000"}</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Mail size={12} className="text-primary" /> {company?.email || "financeiro@empresa.com.br"}</div>
              <p className="text-muted-foreground/60 font-mono">CNPJ: {company?.cnpj || "00.000.000/0001-00"}</p>
            </div>
          </div>
          <div className="text-right space-y-2 self-end md:self-start">
            <BadgeCheck className="ml-auto h-8 w-8 text-primary opacity-20 mb-2" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Proposta Técnico-Comercial</h2>
            <p className="text-4xl font-black text-primary tracking-tighter leading-none">{budget.os}</p>
            <div className="inline-flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full border border-primary/5">
                <Calendar size={12} className="text-primary" />
                <span className="text-[10px] font-bold uppercase tracking-wider">{formatDate(budget.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Destinatário */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12 relative z-10">
          <div className="space-y-4 p-6 rounded-3xl bg-muted/20 border border-primary/5">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-primary">Para o Cliente</h3>
            <div className="space-y-1">
                <p className="font-black text-xl tracking-tight">{budget.client.nomeFantasia}</p>
                <p className="text-xs font-bold text-muted-foreground">{budget.client.razaoSocial}</p>
            </div>
            <div className="text-[11px] space-y-1 text-muted-foreground">
                <p className="font-mono">CNPJ: {budget.client.cpfCnpj}</p>
                <p>{budget.client.endereco}</p>
            </div>
          </div>
          
          <div className="space-y-4 p-6 border-l-4 border-primary bg-background shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-primary">Atendimento Técnico</h3>
            <div className="space-y-1">
                <p className="font-black text-lg tracking-tight">{budget.salesperson?.name || "Representante Comercial"}</p>
                <p className="text-[11px] font-bold text-muted-foreground">{budget.salesperson?.email}</p>
            </div>
            <div className="pt-4 grid grid-cols-2 gap-4 border-t border-dashed">
                <div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Validade</p>
                    <p className="text-xs font-bold">15 dias corridos</p>
                </div>
                <div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Moeda</p>
                    <p className="text-xs font-bold">Real (BRL)</p>
                </div>
            </div>
          </div>
        </div>

        {/* Escopo Técnico */}
        <div className="mb-12 relative z-10">
          <div className="flex items-center gap-3 mb-6">
              <h3 className="text-xs font-black uppercase tracking-widest text-foreground">01. Escopo do Projeto e Serviços</h3>
              <div className="flex-1 h-px bg-muted" />
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap mb-10 font-medium px-4 border-l-2 border-muted italic">
            {budget.description || "Esta proposta contempla o fornecimento de produtos e a execução de serviços técnicos especializados conforme detalhamento abaixo, seguindo as normas de segurança e qualidade vigentes."}
          </p>
          
          <div className="rounded-3xl border border-primary/5 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
                <thead className="bg-muted/50">
                <tr className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    <th className="text-left p-5 w-12">#</th>
                    <th className="text-left p-5">Descrição dos Itens / Especificações</th>
                    <th className="text-center p-5 w-24">Qtd.</th>
                    <th className="text-right p-5 w-32">Unitário</th>
                    <th className="text-right p-5 w-32">Total</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-muted">
                {budget.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-muted/5 transition-colors group">
                    <td className="p-5 text-muted-foreground font-mono text-xs">{String(idx + 1).padStart(2, '0')}</td>
                    <td className="p-5">
                        <p className="font-black text-foreground tracking-tight mb-1">{item.description}</p>
                        <div className="flex gap-2">
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-primary/5 text-primary rounded border border-primary/10">{item.type}</span>
                            {item.ncm && <span className="text-[9px] font-mono font-bold text-muted-foreground/60">NCM: {item.ncm}</span>}
                        </div>
                    </td>
                    <td className="p-5 text-center font-bold">{item.quantity}</td>
                    <td className="p-5 text-right font-medium text-muted-foreground">{formatCurrency(item.unitPrice)}</td>
                    <td className="p-5 text-right font-black text-primary">{formatCurrency(item.quantity * item.unitPrice)}</td>
                    </tr>
                ))}
                </tbody>
            </table>
          </div>
        </div>

        {/* Resumo Financeiro */}
        <div className="flex flex-col sm:flex-row justify-between gap-10 mb-12 relative z-10">
            <div className="flex-1 space-y-6">
                <div className="p-6 rounded-3xl bg-muted/10 border-2 border-dashed border-muted space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">02. Condições de Pagamento</h3>
                    <div className="space-y-3">
                        <p className="text-sm font-bold text-foreground">{budget.paymentTerm?.name || "À combinar"}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {budget.paymentTerm?.installments.map((inst, i) => (
                                <div key={i} className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground bg-white/50 p-2 rounded-xl border">
                                    <BadgeCheck size={12} className="text-primary" />
                                    <span>Parc. {i+1}: {inst.days} dias</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="px-6 py-4 flex items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-yellow-500/5 border border-yellow-500/10 rounded-2xl italic">
                    <Calendar size={14} className="text-yellow-600" />
                    Previsão de Entrega: {formatDate(budget.deliveryDate)}
                </div>
            </div>

            <div className="w-full sm:w-80 space-y-4 p-8 rounded-[2.5rem] bg-foreground text-background shadow-2xl shadow-primary/20">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] opacity-50">
                    <span>Totais da Proposta</span>
                    <Download size={14} />
                </div>
                <div className="space-y-3 pt-4">
                    <div className="flex justify-between text-xs font-bold">
                        <span className="opacity-60 uppercase">Subtotal Bruto</span>
                        <span>{formatCurrency(budget.value / (1 - budget.discount/100))}</span>
                    </div>
                    {budget.discount > 0 && (
                        <div className="flex justify-between text-xs font-black text-primary">
                            <span className="uppercase">Desconto Aplicado ({budget.discount}%)</span>
                            <span>-{formatCurrency((budget.value / (1 - budget.discount/100)) - budget.value)}</span>
                        </div>
                    )}
                    <div className="border-t border-background/10 pt-6 mt-6">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-2">Valor Líquido Final</p>
                        <div className="flex justify-between items-end">
                            <span className="text-4xl font-black tracking-tighter">{formatCurrency(budget.value)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Rodapé e Assinaturas */}
        <div className="mt-auto pt-16 border-t relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
            <div className="flex flex-col items-center">
                <div className="w-full h-px bg-muted-foreground/30 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest mb-1">{company?.razaoSocial || "SUA EMPRESA"}</p>
                <p className="text-[9px] text-muted-foreground">Emissor da Proposta</p>
            </div>
            <div className="flex flex-col items-center">
                <div className="w-full h-px bg-muted-foreground/30 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest mb-1">{budget.client.razaoSocial}</p>
                <p className="text-[9px] text-muted-foreground uppercase font-bold italic">De acordo em: ____/____/____</p>
            </div>
          </div>
          
          <div className="mt-12 text-center">
            <p className="text-[8px] font-medium text-muted-foreground opacity-40 uppercase tracking-[0.5em]">
                Documento gerado eletronicamente através do Sales CRM • {new Date().getFullYear()}
            </p>
          </div>
        </div>

        {/* Ornamentos visuais do documento (Somente tela) */}
        <div className="absolute top-0 right-0 w-1 bg-primary h-full print:hidden" />
      </div>
    </div>
  );
}
