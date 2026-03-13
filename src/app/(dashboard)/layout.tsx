import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { MainSidebar } from "@/components/layout/main-sidebar";
import { UserNav } from "@/components/layout/user-nav";
import { getAppearanceSettings } from "../actions/settingsActions";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }

  const appearance = await getAppearanceSettings();

  return (
    <SidebarProvider>
      <MainSidebar appearance={appearance} userRole={user.role} />
      <SidebarInset>
        <div className="min-h-screen flex flex-col">
          <header className="flex h-16 items-center justify-between border-b px-4 sm:px-6">
            <SidebarTrigger className="mr-2" />
            <div className="flex-1" />
            <UserNav user={user} />
          </header>
          <main className="flex-1 overflow-x-hidden">{children}</main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
