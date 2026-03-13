"use client";

import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, Building, Moon, Sun, BookOpen, ChevronRight, Palette, CheckCircle2, Maximize2, ZapOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { getAppearanceSettings } from "@/app/actions/settingsActions";
import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { logout } from "@/app/actions/authActions";
import type { User } from "@/lib/types";

interface UserNavProps {
  user: User;
}

export function UserNav({ user }: UserNavProps) {
  const [mounted, setMounted] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();
  const [companyName, setCompanyName] = React.useState("CODA AUTOMAÇÃO");
  const { theme, setTheme } = useTheme();
  const [isReadingMode, setIsReadingMode] = React.useState(false);
  const [isCompactMode, setIsCompactMode] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    getAppearanceSettings().then(s => setCompanyName(s.companyName));
    
    if (typeof window !== "undefined") {
        setIsReadingMode(localStorage.getItem("reading-mode") === "true");
        setIsCompactMode(localStorage.getItem("compact-mode") === "true");
        setReducedMotion(localStorage.getItem("reduced-motion") === "true");

        if (localStorage.getItem("reading-mode") === "true") document.body.classList.add("reading-mode");
        if (localStorage.getItem("compact-mode") === "true") document.body.classList.add("compact-mode");
        if (localStorage.getItem("reduced-motion") === "true") document.body.classList.add("reduced-motion");
    }
  }, []);

  const handleLogout = () => {
    startTransition(async () => {
      const result = await logout();
      if (result.success) {
        // Redirecionamento forçado via window.location para garantir limpeza de cache no navegador
        window.location.href = '/login';
      }
    });
  };

  const toggleReadingMode = (checked: boolean) => {
    setIsReadingMode(checked);
    localStorage.setItem("reading-mode", String(checked));
    document.body.classList.toggle("reading-mode", checked);
  };

  const toggleCompactMode = (checked: boolean) => {
    setIsCompactMode(checked);
    localStorage.setItem("compact-mode", String(checked));
    document.body.classList.toggle("compact-mode", checked);
  };

  const toggleReducedMotion = (checked: boolean) => {
    setReducedMotion(checked);
    localStorage.setItem("reduced-motion", String(checked));
    document.body.classList.toggle("reduced-motion", checked);
  };

  if (!mounted || !user) {
    return (
      <Button variant="ghost" className="relative h-10 w-10 rounded-full ring-2 ring-primary/5 p-0 overflow-hidden shadow-sm">
        <Avatar className="h-9 w-9 border-2 border-background">
          <AvatarFallback className="bg-primary text-primary-foreground font-black text-xs">...</AvatarFallback>
        </Avatar>
      </Button>
    );
  }

  const initials = (user.name || "??").substring(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full ring-2 ring-primary/5 hover:ring-primary/20 transition-all p-0 overflow-hidden shadow-sm">
          <Avatar className="h-9 w-9 border-2 border-background">
            <AvatarFallback className="bg-primary text-primary-foreground font-black text-xs">
                {initials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 p-2 shadow-2xl rounded-2xl border-primary/5" align="end" forceMount>
        <DropdownMenuLabel className="p-4 bg-muted/20 rounded-xl mb-2">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-black leading-none flex items-center gap-2">
              {user.name} <CheckCircle2 size={12} className="text-primary" />
            </p>
            <p className="text-[9px] leading-none text-muted-foreground uppercase tracking-widest font-black opacity-60">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        
        <div className="px-2 pt-2 space-y-1">
          <p className="text-[8px] font-black uppercase text-muted-foreground/40 tracking-[0.3em] px-2 py-2">Minha Experiência</p>
          
          <div className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-muted/50 transition-all">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                {theme === "dark" ? <Moon size={14}/> : <Sun size={14}/>}
              </div>
              <Label htmlFor="dark-mode" className="text-xs font-bold cursor-pointer">Tema Coffee</Label>
            </div>
            <Switch id="dark-mode" checked={theme === "dark"} onCheckedChange={(c) => setTheme(c ? "dark" : "light")} className="scale-90" />
          </div>

          <div className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-muted/50 transition-all">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary"><BookOpen size={14}/></div>
              <Label htmlFor="reading-mode" className="text-xs font-bold cursor-pointer">Modo Leitura</Label>
            </div>
            <Switch id="reading-mode" checked={isReadingMode} onCheckedChange={toggleReadingMode} className="scale-90" />
          </div>

          <div className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-muted/50 transition-all">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary"><Maximize2 size={14}/></div>
              <Label htmlFor="compact-mode" className="text-xs font-bold cursor-pointer">Modo Compacto</Label>
            </div>
            <Switch id="compact-mode" checked={isCompactMode} onCheckedChange={toggleCompactMode} className="scale-90" />
          </div>

          <div className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-muted/50 transition-all">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary"><ZapOff size={14}/></div>
              <Label htmlFor="reduced-motion" className="text-xs font-bold cursor-pointer">Performance (Lite)</Label>
            </div>
            <Switch id="reduced-motion" checked={reducedMotion} onCheckedChange={toggleReducedMotion} className="scale-90" />
          </div>
        </div>

        <DropdownMenuSeparator className="my-2" />
        
        <DropdownMenuGroup className="px-1 space-y-1">
           <DropdownMenuItem asChild className="rounded-xl h-11 focus:bg-primary/5 cursor-pointer px-3">
            <Link href="/settings/company">
                <Building className="mr-3 h-4 w-4 text-muted-foreground" />
                <span className="flex-1 text-sm font-bold truncate">{companyName}</span>
                <ChevronRight size={12} className="text-muted-foreground/30" />
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl h-11 focus:bg-primary/5 cursor-pointer px-3">
            <Link href="/settings/appearance">
                <Palette className="mr-3 h-4 w-4 text-muted-foreground" />
                <span className="flex-1 text-sm font-bold">Personalização Global</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        
        <DropdownMenuSeparator className="my-2" />
        
        <DropdownMenuItem 
            onClick={handleLogout}
            disabled={isPending}
            className="text-destructive focus:bg-destructive/5 focus:text-destructive rounded-xl h-11 cursor-pointer font-black px-3 uppercase text-[10px] tracking-widest"
        >
          {isPending ? <Loader2 className="mr-3 h-4 w-4 animate-spin" /> : <LogOut className="mr-3 h-4 w-4" />}
          <span>{isPending ? "Saindo..." : "Encerrar Sessão"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
