import { getClientDetails } from "@/app/actions/clientActions";
import { getUsers } from "@/app/actions/userActions";
import { ClientDetailView } from "@/components/clients/client-detail-view";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await getClientDetails(id);
  const users = await getUsers();

  if (!client) {
    notFound();
  }

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <div className="mb-6">
            <Button asChild variant="outline" size="sm">
                <Link href="/clients">
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Voltar para Clientes
                </Link>
            </Button>
        </div>
        <ClientDetailView client={client} users={users} />
      </div>
    </main>
  );
}
