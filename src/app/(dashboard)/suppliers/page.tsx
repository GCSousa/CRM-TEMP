import { getSuppliers } from "@/app/actions/supplierActions";
import { SuppliersView } from "@/components/suppliers/suppliers-view";
import { Truck } from "lucide-react";

/**
 * @fileoverview Página de Gestão de Fornecedores.
 * Implementa funcionalidades de CRUD e importação/exportação de planilhas.
 */

export default async function SuppliersPage() {
  const suppliers = await getSuppliers();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-4 mb-2">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <Truck size={28} />
            </div>
            <div>
                <h1 className="text-3xl font-black tracking-tighter text-foreground">
                Fornecedores
                </h1>
                <p className="text-sm font-medium text-muted-foreground">
                Gestão de parceiros comerciais, materiais e prestadores de serviço.
                </p>
            </div>
        </div>
        
        <div className="mt-8">
          <SuppliersView initialSuppliers={suppliers} />
        </div>
      </div>
    </main>
  );
}
