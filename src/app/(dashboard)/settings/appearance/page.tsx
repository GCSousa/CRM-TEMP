import { getAppearanceSettings } from "@/app/actions/settingsActions";
import { AppearanceForm } from "@/components/settings/appearance-form";

export default async function AppearancePage() {
  const settings = await getAppearanceSettings();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Personalização
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie a identidade visual e a marca da sua plataforma CRM.
        </p>
      </div>
      <div className="mt-8 max-w-3xl mx-auto">
        <AppearanceForm initialData={settings} />
      </div>
    </main>
  );
}
