"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
    Building, 
    CalendarClock, 
    Package, 
    PlusCircle, 
    Code, 
    Bug,
    ArrowUpRight,
    UserCircle2,
    Save,
    Loader2
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { impersonateRole } from "@/app/actions/authActions";
import { getDeveloperSettings, updateDeveloperSettings } from "@/app/actions/settingsActions";
import { USER_ROLES, type UserRole, type ContactHistoryWithClient, type CompanySettings, type ActivityLog, type Product, type DeveloperSettings } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/**
 * @fileoverview Visões especializadas para diferentes papéis de usuários.
 * Implementa shadowing robusto para desenvolvedores.
 */

// Dashboard Financeiro
export function FinanceDashboard({ history, company }: { history: ContactHistoryWithClient[], company?: CompanySettings }) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-700">
            <div className="lg:col-span-8 space-y-8">
                <Card className="border-none shadow-xl bg-card overflow-hidden">
                    <CardHeader className="bg-muted/30 border-b p-8">
                        <div className="flex items-center gap-4 text-primary">
                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
                                <CalendarClock size={28} />
                            </div>
                            <div>
                                <CardTitle className="text-2xl font-black tracking-tighter">Follow-ups de Cobrança</CardTitle>
                                <CardDescription>Tratativas financeiras e promessas de pagamento pendentes.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="p-8 space-y-4">
                            {history.slice(0, 5).map(h => (
                                <div key={h.id} className="flex items-center justify-between p-4 rounded-2xl border bg-background hover:bg-primary/5 transition-colors group">
                                    <div className="space-y-1">
                                        <p className="font-black text-sm">{h.client.nomeFantasia}</p>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase">{h.subject}</p>
                                    </div>
                                    <Badge variant="outline" className="font-black text-[9px] uppercase">{h.type}</Badge>
                                </div>
                            ))}
                            <Button asChild variant="ghost" className="w-full font-bold h-12 rounded-xl">
                                <Link href="/history">Ver Histórico Completo <ArrowUpRight className="ml-2 h-4 w-4" /></Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-4 space-y-8">
                <Card className="border-none shadow-xl bg-foreground text-background overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-6 opacity-10"><Building size={100} className="text-primary" /></div>
                    <CardHeader className="relative z-10">
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary">Emissor Fiscal</p>
                        <CardTitle className="text-xl font-black tracking-tighter">Dados da Empresa</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6 relative z-10">
                        <div className="space-y-4">
                            <div>
                                <p className="text-[9px] font-black uppercase opacity-40">Razão Social</p>
                                <p className="font-bold text-sm truncate">{company?.razaoSocial || 'Não configurado'}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-black uppercase opacity-40">CNPJ</p>
                                <p className="font-mono text-xs">{company?.cnpj || '---'}</p>
                            </div>
                        </div>
                        <Button asChild variant="outline" className="w-full bg-background/5 border-background/10 text-background font-bold h-11 hover:bg-background/10">
                            <Link href="/settings/company">Editar Dados Fiscais</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

// Dashboard Desenvolvedor
export function DeveloperDashboard({ logs }: { logs: ActivityLog[] }) {
    const { toast } = useToast();
    const [isSaving, setIsSaving] = React.useState(false);
    const [isImpersonating, setIsImpersonating] = React.useState(false);
    const [devSettings, setDevSettings] = React.useState<DeveloperSettings | null>(null);
    const [impersonateTarget, setImpersonateTarget] = React.useState<UserRole | "">("");

    React.useEffect(() => {
        getDeveloperSettings().then(setDevSettings);
    }, []);

    const handleImpersonate = async () => {
        if (!impersonateTarget) return;
        setIsImpersonating(true);
        const result = await impersonateRole(impersonateTarget as UserRole);
        if (result.success) {
            toast({ title: "Shadowing Ativado", description: `Mudando visão para ${impersonateTarget}...` });
            // Redirecionamento total para forçar o recarregamento do layout e sidebar no servidor
            window.location.href = '/'; 
        } else {
            toast({ variant: "destructive", title: "Erro", description: result.message });
            setIsImpersonating(false);
        }
    };

    const handleUpdateNotes = async () => {
        if (!devSettings) return;
        setIsSaving(true);
        const result = await updateDeveloperSettings(devSettings.notes, devSettings.version);
        if (result.success) {
            toast({ title: "Sincronizado", description: "Notas de desenvolvimento atualizadas globalmente." });
        }
        setIsSaving(false);
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-700">
            <div className="lg:col-span-8 space-y-8">
                <Card className="border-none shadow-xl bg-card overflow-hidden">
                    <CardHeader className="bg-muted/30 border-b p-8">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center gap-4 text-purple-600">
                                <div className="h-12 w-12 rounded-2xl bg-purple-500/10 flex items-center justify-center shadow-inner">
                                    <Code size={28} />
                                </div>
                                <div>
                                    <CardTitle className="text-2xl font-black tracking-tighter">System Pulse</CardTitle>
                                    <CardDescription>Auditoria técnica e telemetria de ações.</CardDescription>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10">
                                <UserCircle2 size={20} className="text-purple-600" />
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black uppercase text-purple-600 tracking-widest">Assumir Papel</span>
                                    <div className="flex gap-2 mt-1">
                                        <Select value={impersonateTarget} onValueChange={(v) => setImpersonateTarget(v as UserRole)}>
                                            <SelectTrigger className="h-8 w-32 text-[10px] font-bold border-purple-200"><SelectValue placeholder="Selecionar..." /></SelectTrigger>
                                            <SelectContent>
                                                {USER_ROLES.map(r => <SelectItem key={r} value={r} className="text-[10px] font-bold uppercase">{r.replace('_', ' ')}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <Button 
                                            size="sm" 
                                            className="h-8 bg-purple-600 hover:bg-purple-700 font-black uppercase tracking-tighter" 
                                            onClick={handleImpersonate} 
                                            disabled={isImpersonating || !impersonateTarget}
                                        >
                                            {isImpersonating ? <Loader2 size={12} className="animate-spin" /> : "GO"}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="space-y-4">
                            {logs.slice(0, 10).map(log => (
                                <div key={log.id} className="flex gap-4 p-3 rounded-xl border border-primary/5 bg-background font-mono text-[10px] group hover:border-purple-500/30 transition-colors">
                                    <span className="text-muted-foreground whitespace-nowrap opacity-40">{new Date(log.createdAt).toLocaleTimeString()}</span>
                                    <span className="font-black text-primary uppercase min-w-[100px]">{log.action}</span>
                                    <span className="text-muted-foreground truncate flex-1">{log.details}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-4 space-y-8">
                <Card className="border-none shadow-xl bg-purple-900 text-white overflow-hidden">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Bug size={18} className="text-purple-400" />
                                <CardTitle className="text-lg font-black tracking-tighter">Debug & Updates</CardTitle>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-purple-300 hover:text-white hover:bg-white/10 h-8 w-8" 
                                onClick={handleUpdateNotes} 
                                disabled={isSaving}
                            >
                                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <label className="text-[9px] font-black uppercase opacity-40 tracking-widest mb-2 block text-purple-200">Versão Atual</label>
                                <Input 
                                    className="bg-white/5 border-white/10 text-white font-mono text-xs focus:bg-white/10" 
                                    value={devSettings?.version || ""} 
                                    onChange={(e) => setDevSettings(s => s ? {...s, version: e.target.value} : null)}
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-black uppercase opacity-40 tracking-widest mb-2 block text-purple-200">Logs de Desenvolvimento</label>
                                <Textarea 
                                    className="bg-white/5 border-white/10 text-white text-xs min-h-[150px] leading-relaxed resize-none focus:bg-white/10" 
                                    value={devSettings?.notes || ""} 
                                    onChange={(e) => setDevSettings(s => s ? {...s, notes: e.target.value} : null)}
                                    placeholder="Descreva bugs conhecidos ou próximas implementações..."
                                />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-black/20 border border-white/5 flex items-center justify-between">
                            <span className="text-[9px] font-black uppercase opacity-40">Build Status</span>
                            <Badge className="bg-green-500 font-black text-[9px] tracking-widest uppercase h-5">Stable</Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

// Dashboard Compras
export function BuyerDashboard({ products }: { products: Product[] }) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-700">
            <div className="lg:col-span-8 space-y-8">
                <Card className="border-none shadow-xl bg-card overflow-hidden">
                    <CardHeader className="bg-muted/30 border-b p-8">
                        <div className="flex items-center gap-4 text-orange-600">
                            <div className="h-12 w-12 rounded-2xl bg-orange-500/10 flex items-center justify-center shadow-inner">
                                <Package size={28} />
                            </div>
                            <div>
                                <CardTitle className="text-2xl font-black tracking-tighter">Gestão de Itens</CardTitle>
                                <CardDescription>Catálogo de produtos e suprimentos.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {products.slice(0, 6).map(p => (
                                <div key={p.id} className="p-4 rounded-2xl border bg-background flex justify-between items-center group">
                                    <div>
                                        <p className="font-black text-sm">{p.name}</p>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase">{p.unit || 'un'}</p>
                                    </div>
                                    <span className="font-black text-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity">R$ {p.cost.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <Button asChild className="w-full mt-8 h-12 rounded-xl font-bold">
                            <Link href="/products">Ver Todos Produtos</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-4 space-y-8">
                <Card className="border-none shadow-2xl bg-primary text-primary-foreground">
                    <CardHeader>
                        <CardTitle className="text-xl font-black tracking-tighter">Solicitar Novo Item</CardTitle>
                        <CardDescription className="text-primary-foreground/70">Pedido de inclusão de material no catálogo.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="p-6 rounded-2xl bg-white/10 border border-white/20 flex flex-col items-center justify-center text-center space-y-4">
                            <PlusCircle size={40} />
                            <p className="text-xs font-medium">Preencha os dados técnicos para que o orçamentista possa utilizar em novas propostas.</p>
                        </div>
                        <Button variant="secondary" className="w-full h-12 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg">Cadastrar Produto</Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
