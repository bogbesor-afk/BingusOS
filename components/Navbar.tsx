import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div>
      <header className="flex items-center justify-between gap-4 border-b border-black/[.08] bg-white px-6 py-4 dark:border-white/[.145] dark:bg-zinc-950">
        <form action="/search" method="get" className="w-full max-w-sm">
          <input
            type="search"
            name="q"
            placeholder="Search projects, notes, tasks..."
            className="w-full rounded-md border border-black/[.08] bg-white px-3 py-1.5 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus:shadow-[0_0_0_2px_var(--accent-glow)]"
          />
        </form>
        <div className="flex shrink-0 items-center gap-4">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {user?.email}
          </span>
          <LogoutButton />
        </div>
      </header>
      <div className="led-strip hidden dark:block" />
    </div>
  );
}
