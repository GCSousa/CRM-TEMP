'use client';

import * as React from 'react';
import { ExternalLink, LogIn, Loader2, ShieldCheck, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { login } from '@/app/actions/authActions';
import { USER_ROLES, type UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const roleLabels: Record<UserRole, string> = {
  administrador: "Admin",
  orcamentista: "Orçamento",
  desenvolvedor: "Dev",
  vendedor: "Vendedor",
  representante: "Externo",
  usuario_padrao: "Padrão",
  compras: "Compras",
  financeiro: "Financeiro",
};

const roleData: Record<UserRole, { email: string; pass: string }> = {
  administrador: { email: "admin@coda.com.br", pass: "coda123" },
  orcamentista: { email: "orcamento@coda.com.br", pass: "coda123" },
  desenvolvedor: { email: "dev@coda.com.br", pass: "coda123" },
  vendedor: { email: "vendas@coda.com.br", pass: "coda123" },
  representante: { email: "externo@coda.com.br", pass: "coda123" },
  usuario_padrao: { email: "usuario@coda.com.br", pass: "coda123" },
  compras: { email: "compras@coda.com.br", pass: "coda123" },
  financeiro: { email: "financeiro@coda.com.br", pass: "coda123" },
};

export default function LoginPage() {
  const { toast } = useToast();
  const [isPending, setIsPending] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [selectedRole, setSelectedRole] = React.useState<UserRole | null>(null);

  const handleFillForm = (role: UserRole) => {
    const data = roleData[role];
    setEmail(data.email);
    setPassword(data.pass);
    setSelectedRole(role);
    toast({
        title: `Dados de ${roleLabels[role]} carregados`,
        description: "Agora clique em 'Entrar no Sistema' para validar.",
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
        toast({ variant: "destructive", title: "Campos obrigatórios", description: "Informe e-mail e senha da CODA AUTOMAÇÃO." });
        return;
    }

    setIsPending(true);
    try {
      const result = await login(email, password);
      
      if (result.success) {
        toast({ title: "Acesso Autorizado", description: "Carregando seu dashboard..." });
        setTimeout(() => {
            window.location.href = '/';
        }, 100);
      } else {
        toast({ variant: "destructive", title: "Falha de Acesso", description: result.message });
        setIsPending(false);
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Erro de Conexão", description: "O servidor da CODA não respondeu corretamente." });
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f8f9fa]">
      <div className="hidden lg:block lg:w-3/5 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform hover:scale-110"
          style={{ 
            backgroundImage: "url('https://picsum.photos/seed/coda-industrial/1200/800')",
            transitionDuration: '10000ms' // Usando style inline para evitar ambiguidades no Turbopack
          }}
          data-ai-hint="modern factory floor"
        />
        <div className="absolute inset-0 bg-black/30 backdrop-grayscale-[0.2]" />
        <div className="absolute bottom-12 left-12 z-10">
            <div className="h-1 bg-primary w-24 mb-4" />
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase leading-tight">
                Eficiência Industrial<br/>
                <span className="text-primary italic">CODA AUTOMAÇÃO</span>
            </h2>
        </div>
      </div>

      <div className="w-full lg:w-2/5 flex flex-col relative bg-white shadow-2xl">
        <div className="p-6 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <ShieldCheck className="text-primary h-5 w-5" />
                </div>
                <span className="font-black text-xs uppercase tracking-[0.2em] text-muted-foreground/60">Portal Seguro</span>
            </div>
            <a href="https://contas.codars.com.br/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[10px] font-black uppercase text-primary tracking-widest hover:opacity-70 transition-opacity">
                Empresa <ExternalLink size={14} />
            </a>
        </div>

        <div className="flex-1 flex flex-col justify-center px-8 sm:px-20 py-12">
            <div className="mx-auto w-full max-w-sm space-y-10">
                <div className="text-center space-y-4">
                    <div className="h-16 w-16 rounded-[1.5rem] bg-primary flex items-center justify-center mx-auto shadow-xl shadow-primary/20 rotate-3 transition-transform hover:rotate-0 duration-500">
                        <LogIn className="text-white h-8 w-8 -rotate-3" />
                    </div>
                    <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">Identifique-se</h1>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest opacity-60">Acesso exclusivo CODA AUTOMAÇÃO</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-4">
                        <div className="relative group">
                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors h-5 w-5" />
                            <Input 
                                type="email" 
                                placeholder="E-mail Corporativo" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="h-14 bg-muted/20 border-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-2xl px-14 font-bold text-sm"
                            />
                        </div>
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors h-5 w-5" />
                            <Input 
                                type="password" 
                                placeholder="Sua Senha Industrial" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="h-14 bg-muted/20 border-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-2xl px-14 font-bold text-sm"
                            />
                        </div>
                    </div>

                    <Button 
                        type="submit"
                        className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest shadow-2xl shadow-primary/20 rounded-2xl text-base btn-hover-effect" 
                        disabled={isPending}
                    >
                        {isPending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processando</> : "Entrar no Sistema"}
                    </Button>
                </form>

                <div className="pt-10 space-y-6 border-t border-dashed">
                    <div className="flex items-center gap-2">
                        <span className="h-px flex-1 bg-muted" />
                        <span className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.3em]">Ambiente de Testes CODA</span>
                        <span className="h-px flex-1 bg-muted" />
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {USER_ROLES.map((role) => (
                            <Button 
                                key={role} 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleFillForm(role)}
                                disabled={isPending}
                                className={cn(
                                    "h-10 text-[9px] font-black uppercase rounded-xl border-primary/5 hover:border-primary/40 hover:bg-primary/5 transition-all shadow-sm",
                                    selectedRole === role && "border-primary bg-primary/10"
                                )}
                            >
                                {roleLabels[role]}
                            </Button>
                        ))}
                    </div>
                    
                    <p className="text-[9px] text-center text-muted-foreground font-medium italic leading-relaxed">
                        Clique em um perfil para preencher os dados de teste da CODA AUTOMAÇÃO.
                    </p>
                </div>
            </div>
        </div>

        <div className="p-12 mt-auto flex justify-center border-t border-muted/30">
            <div className="flex items-center gap-3 opacity-40 hover:opacity-100 transition-opacity">
                <span className="text-xl font-black text-foreground tracking-tighter uppercase">CODA</span>
                <div className="h-5 w-1.5 bg-primary rotate-12 rounded-full" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] pt-1">Industrial CRM</span>
            </div>
        </div>
      </div>
    </div>
  );
}
