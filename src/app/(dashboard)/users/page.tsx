import { getUsers } from "@/app/actions/userActions";
import { UsersView } from "@/components/users/users-view";

export default async function UsersPage() {
  const users = await getUsers();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Usuários
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie os usuários da sua organização.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <UsersView initialUsers={users} />
      </div>
    </main>
  );
}
