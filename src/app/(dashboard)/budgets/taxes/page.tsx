import { getTaxes, getTaxGroups } from "@/app/actions/taxActions";
import { TaxesView } from "@/components/taxes/taxes-view";

export default async function TaxesPage() {
  const taxes = await getTaxes();
  const groups = await getTaxGroups();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Impostos
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie os impostos e grupos tributários para seus orçamentos.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <TaxesView taxes={taxes} groups={groups} />
      </div>
    </main>
  );
}
