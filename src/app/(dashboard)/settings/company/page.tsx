import { getCompanySettings } from "@/app/actions/settingsActions";
import { CompanySettingsForm } from "@/components/settings/company-settings-form";

/**
 * @fileoverview Página de Configurações da Empresa.
 * Permite ao administrador definir os dados do emissor das Notas Fiscais.
 */

export default async function CompanySettingsPage() {
  const company = await getCompanySettings();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Minha Empresa
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie os dados da sua empresa que aparecerão nas Notas Fiscais e orçamentos.
        </p>
      </div>
      <div className="mt-8 max-w-3xl mx-auto">
        <CompanySettingsForm initialData={company} />
      </div>
    </main>
  );
}
