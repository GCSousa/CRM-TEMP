import { getContactHistoryWithClient } from "@/app/actions/contactHistoryActions";
import { getClients } from "@/app/actions/clientActions";
import { HistoryView } from "@/components/history/history-view";

export default async function HistoryPage() {
  const history = await getContactHistoryWithClient();
  const clients = await getClients();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Histórico
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Acompanhe todos os pontos de contato com seus clientes e gerencie follow-ups.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <HistoryView history={history} clients={clients} />
      </div>
    </main>
  );
}
