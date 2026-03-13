
import * as React from "react";
import { getAppearanceSettings } from "@/app/actions/settingsActions";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";

export default async function ShareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const appearance = await getAppearanceSettings();

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <header className="h-16 border-b bg-background/80 backdrop-blur-md sticky top-0 z-50 flex items-center px-6 sm:px-12">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shadow-lg">
              <ShieldCheck className="text-primary-foreground h-5 w-5" />
            </div>
            <span className="font-black text-primary tracking-tighter uppercase text-sm">
              {appearance.companyName}
            </span>
          </div>
          <div className="text-[10px] font-black uppercase text-muted-foreground/40 tracking-widest hidden sm:block">
            Portal de Colaboração Externa
          </div>
        </div>
      </header>
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-12">
        {children}
      </main>
      <footer className="py-8 border-t bg-muted/20 text-center">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
          Gerado via Sales Forecast CRM &copy; {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
