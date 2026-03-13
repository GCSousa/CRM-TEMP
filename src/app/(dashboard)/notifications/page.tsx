import { getNotificationsWithClient } from "@/app/actions/notificationActions";
import { NotificationsView } from "@/components/notifications/notifications-view";

export default async function NotificationsPage() {
  const notifications = await getNotificationsWithClient();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Alertas
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie e acompanhe todos os seus alertas e notificações.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <NotificationsView notifications={notifications} />
      </div>
    </main>
  );
}
