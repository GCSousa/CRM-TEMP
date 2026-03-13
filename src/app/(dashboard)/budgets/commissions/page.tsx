import { getCommissionables, getCommissionGroups } from "@/app/actions/commissionActions";
import { getUsers } from "@/app/actions/userActions";
import { CommissionsView } from "@/components/commissions/commissions-view";

export default async function CommissionsPage() {
  const commissionables = await getCommissionables();
  const groups = await getCommissionGroups();
  const users = await getUsers();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Comissões
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie as regras de comissão e grupos de comissionáveis.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <CommissionsView 
          commissionables={commissionables} 
          groups={groups} 
          users={users} 
        />
      </div>
    </main>
  );
}
