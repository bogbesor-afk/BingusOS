import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <header className="flex items-center justify-between border-b border-black/[.08] bg-white px-6 py-4 dark:border-white/[.145] dark:bg-zinc-950">
        <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
          BingusOS
        </h1>
        <LogoutButton />
      </header>
      <main className="flex flex-1 items-center justify-center">
        <p className="text-zinc-600 dark:text-zinc-400">
          Signed in as {user?.email}. Projects, notes, and tasks will live here.
        </p>
      </main>
    </div>
  );
}
