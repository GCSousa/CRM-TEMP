
import { getClients } from "@/app/actions/clientActions";
import { getBudgetsWithDetails as getBudgets } from "@/app/actions/budgetActions";
import { getUsers } from "@/app/actions/userActions";
import { getContactHistoryWithClient } from "@/app/actions/contactHistoryActions";
import { getCompanySettings } from "@/app/actions/settingsActions";
import { getProducts } from "@/app/actions/productActions";
import { readDb } from "@/lib/db";
import { DashboardClientView } from "@/components/dashboard/dashboard-client-view";
import { FinanceDashboard, DeveloperDashboard, BuyerDashboard } from "@/components/dashboard/role-dashboards";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  
  if (!user) {
      redirect('/login');
  }

  const budgets = await getBudgets();
  const clients = await getClients();
  const users = await getUsers();
  const { logs } = await readDb();
  const history = await getContactHistoryWithClient();
  const company = await getCompanySettings();
  const products = await getProducts();

  // Lógica de Filtragem por Função
  let filteredBudgets = budgets;
  
  if (user.role === 'representante') {
      // Representante vê apenas o que é dele
      filteredBudgets = budgets.filter(b => b.salespersonId === user.id);
  }

  const renderDashboardByRole = () => {
      switch (user.role) {
          case 'financeiro':
              return <FinanceDashboard history={history} company={company} />;
          
          case 'desenvolvedor':
              return <DeveloperDashboard logs={logs || []} />;
          
          case 'compras':
              return <BuyerDashboard products={products} />;
          
          case 'representante':
          case 'vendedor':
          case 'orcamentista':
          case 'administrador':
          case 'usuario_padrao':
          default:
              return (
                <DashboardClientView 
                    budgets={filteredBudgets} 
                    clients={clients} 
                    users={users} 
                />
              );
      }
  };

  const getPageTitle = () => {
      switch (user.role) {
          case 'financeiro': return "Mesa Financeira";
          case 'desenvolvedor': return "Console de Desenvolvimento";
          case 'compras': return "Portal de Suprimentos";
          case 'representante': return "Meu Painel de Vendas";
          default: return "Performance Comercial";
      }
  }

  const getPageSubtitle = () => {
      switch (user.role) {
          case 'financeiro': return "Monitoramento Fiscal e Conciliação";
          case 'desenvolvedor': return "Telemetria e Debug do Ecossistema";
          case 'compras': return "Gestão de Catálogo e Fornecedores";
          case 'representante': return "Minha Carteira Exclusiva";
          default: return "Inteligência de Vendas e Forecast Industrial";
      }
  }

  return (
    <main className="p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
            <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">
            {getPageTitle()}
            </h1>
            <p className="mt-1 text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] opacity-60">
            {getPageSubtitle()}
            </p>
        </div>
        <div className="px-4 py-2 bg-primary/5 border border-primary/10 rounded-xl flex items-center gap-3">
            <div className="flex flex-col items-end">
                <span className="text-[8px] font-black uppercase text-muted-foreground tracking-widest opacity-40">Usuário Logado</span>
                <span className="text-[10px] font-black text-foreground">{user.name}</span>
            </div>
            <div className="h-8 w-px bg-muted" />
            <div className="flex flex-col">
                <span className="text-[8px] font-black uppercase text-muted-foreground tracking-widest opacity-40">Perfil</span>
                <span className="text-[10px] font-black uppercase text-primary">{user.role.replace('_', ' ')}</span>
            </div>
        </div>
      </div>

      {renderDashboardByRole()}
    </main>
  );
}
