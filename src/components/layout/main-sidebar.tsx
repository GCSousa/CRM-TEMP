"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Briefcase, 
  Home, 
  Users, 
  ClipboardList,
  ChevronDown,
  PlusCircle,
  Wallet,
  Landmark,
  Percent,
  CalendarClock,
  Package,
  Wrench,
  Truck,
  Timer,
  Coins,
  Tag,
  LayoutGrid,
  ReceiptText,
  Building,
  Zap,
  ListChecks,
  Boxes,
  FileCode,
  FolderPlus,
  History,
  BarChart3,
  MonitorSmartphone,
  ShieldCheck,
  BellRing,
  Target
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { UserRole, AppearanceSettings } from "@/lib/types";

// Lógica de menu baseada em role
const menuConfig = [
  {
    group: 'Geral',
    roles: ['administrador', 'orcamentista', 'vendedor', 'representante', 'usuario_padrao', 'compras', 'financeiro', 'desenvolvedor'],
    items: [
      { href: "/", label: "Início", icon: Home },
      { 
        label: "Orçamentos", 
        icon: Briefcase,
        roles: ['administrador', 'vendedor', 'representante', 'orcamentista', 'financeiro', 'usuario_padrao'],
        subItems: [
          { href: "/budgets", label: "Visão Geral", icon: LayoutGrid },
          { href: "/budgets/new", label: "Novo Orçamento", icon: PlusCircle, roles: ['administrador', 'vendedor', 'representante', 'orcamentista'] },
          { href: "/reports", label: "Relatórios", icon: BarChart3, roles: ['administrador', 'vendedor', 'orcamentista', 'financeiro'] },
        ]
      },
      { 
        label: "Follow-up", 
        icon: CalendarClock,
        roles: ['administrador', 'financeiro'],
        subItems: [
          { href: "/history", label: "Visão Geral", icon: LayoutGrid },
        ]
      },
      { 
        label: "Notificações", 
        icon: BellRing,
        roles: ['administrador', 'financeiro'],
        subItems: [
          { href: "/notifications", label: "Alertas", icon: BellRing },
        ]
      },
      { 
        label: "Faturamento", 
        icon: ReceiptText,
        roles: ['administrador', 'financeiro'],
        subItems: [
          { href: "/billing", label: "Visão Geral", icon: LayoutGrid },
        ]
      },
      {
        label: "Receitas",
        icon: ClipboardList,
        roles: ['administrador', 'orcamentista', 'compras', 'vendedor'],
        subItems: [
          { href: "/recipes", label: "Visão Geral", icon: LayoutGrid },
          { href: "/products", label: "Produtos", icon: Package },
          { href: "/services", label: "Serviços", icon: Wrench },
          { href: "/recipes/expenses", label: "Despesas", icon: Wallet },
        ]
      },
      { href: "/clients", label: "Clientes", icon: Users, roles: ['administrador', 'vendedor', 'representante', 'financeiro', 'orcamentista'] },
      { href: "/suppliers", label: "Fornecedores", icon: Truck, roles: ['administrador', 'compras'] },
    ],
  },
  {
    group: 'Organização',
    roles: ['administrador', 'desenvolvedor'],
    items: [
      { href: "/users", label: "Usuários", icon: Users, roles: ['administrador'] },
      { href: "/settings/company", label: "Dados Fiscais", icon: Building, roles: ['administrador', 'financeiro'] },
      { href: "/settings/logs", label: "Logs de Auditoria", icon: History },
      {
        label: "Centro de Custos",
        icon: Coins,
        roles: ['administrador'],
        subItems: [
          { href: "/budgets/taxes", label: "Impostos", icon: Landmark },
          { href: "/budgets/commissions", label: "Comissões", icon: Percent },
          { href: "/budgets/deadlines", label: "Prazos", icon: CalendarClock },
          { href: "/budgets/margin", label: "Margem Alvo", icon: Target },
          { href: "/budgets/man-hour", label: "Homem Hora", icon: Timer },
          { href: "/budgets/discount", label: "Desconto", icon: Tag },
        ]
      }
    ],
  },
  {
    group: 'Sistema',
    roles: ['administrador', 'desenvolvedor'],
    items: [
      {
        label: "Integrações",
        icon: Zap,
        subItems: [
          { href: "/integrations/taskflow", label: "TaskFlow", icon: ListChecks },
          { href: "/integrations/inventory", label: "Inventory", icon: Boxes },
          { href: "/integrations/nf", label: "Notas Fiscais", icon: FileCode },
          { href: "/integrations/ftp", label: "Arquivos (FTP)", icon: FolderPlus },
          { href: "/integrations/notifications", label: "Notificações", icon: BellRing },
        ]
      },
      { href: "/settings/appearance", label: "Personalização", icon: MonitorSmartphone, roles: ['administrador'] }
    ],
  },
];

interface MainSidebarProps {
  appearance: AppearanceSettings;
  userRole: UserRole;
}

export function MainSidebar({ appearance, userRole }: MainSidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = React.useState(false);
  const [openCollapsibles, setOpenCollapsibles] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const filteredMenu = React.useMemo(() => {
    return menuConfig
      .filter(group => group.roles.includes(userRole))
      .map(group => ({
        ...group,
        items: group.items.filter(item => {
            const hasRoles = 'roles' in item && Array.isArray(item.roles);
            return !hasRoles || (item.roles as string[]).includes(userRole);
        })
      }))
      .filter(group => group.items.length > 0);
  }, [userRole]);

  const showLogo = appearance.sidebarBranding === 'logo' || appearance.sidebarBranding === 'both';
  const showName = appearance.sidebarBranding === 'name' || appearance.sidebarBranding === 'both';

  if (!mounted) {
    return <Sidebar collapsible="offcanvas" className="border-r border-primary/5" />;
  }

  return (
    <Sidebar collapsible="offcanvas" className="border-r border-primary/5">
      <SidebarHeader>
        <div className="flex items-center gap-3 p-4 h-16 overflow-hidden">
          {showLogo && appearance.logoUrl ? (
              <img src={appearance.logoUrl} alt="Logo" className="h-8 w-auto object-contain" />
          ) : showLogo ? (
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="text-primary h-5 w-5" />
              </div>
          ) : null}
          
          {showName && (
              <h2 className="text-lg font-black text-primary tracking-tighter truncate">
                {appearance.companyName}
              </h2>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent className="px-3 pb-8">
        {filteredMenu.map((group) => (
          <SidebarGroup key={group.group}>
            <SidebarGroupLabel className="px-4 pt-6 pb-2 text-[9px] font-black tracking-[0.2em] text-muted-foreground/40 uppercase">
              {group.group}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.label}>
                    {'subItems' in item && item.subItems ? (
                      <Collapsible 
                        open={openCollapsibles[item.label]} 
                        onOpenChange={(open) => setOpenCollapsibles(p => ({...p, [item.label]: open}))}
                        className="w-full"
                      >
                        <CollapsibleTrigger asChild>
                            <SidebarMenuButton 
                            isActive={item.subItems.some(s => pathname === s.href)}
                            tooltip={item.label}
                            className="h-10 px-4"
                            >
                            <item.icon className="h-5 w-5 shrink-0" />
                            <span className="font-bold flex-1 truncate">{item.label}</span>
                            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", openCollapsibles[item.label] && "rotate-180")} />
                            </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub className="ml-4 border-l-2 border-primary/5 pl-2 mt-1 space-y-1">
                            {item.subItems
                                .filter(s => !('roles' in s) || (s.roles as string[]).includes(userRole))
                                .map(sub => (
                              <SidebarMenuSubItem key={sub.href}>
                                <SidebarMenuSubButton asChild isActive={pathname === sub.href} className="h-8.5 px-4 font-semibold transition-all hover:pl-6">
                                  <Link href={sub.href}>
                                    {sub.icon && <sub.icon className="h-3 w-3 mr-2 opacity-50" />}
                                    <span className="truncate">{sub.label}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </Collapsible>
                    ) : (
                      <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.label} className="h-10 px-4">
                        <Link href={item.href || "#"}>
                          <item.icon className="h-5 w-5 shrink-0" />
                          <span className="font-bold truncate">{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
