import { getServices } from "@/app/actions/serviceActions";
import { getManHourSettings } from "@/app/actions/settingsActions";
import { ServicesView } from "@/components/services/services-view";

export default async function ServicesPage() {
  const services = await getServices();
  const settings = await getManHourSettings();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Serviços
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie os serviços oferecidos em seus orçamentos.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <ServicesView initialServices={services} manHourCost={settings.manHourCost} />
      </div>
    </main>
  );
}
