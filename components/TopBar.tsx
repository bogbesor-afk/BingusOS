import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import TopNav from "@/components/TopNav";

export default async function TopBar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="sticky top-0 z-30">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[.08] bg-white/80 px-6 py-3 backdrop-blur-md dark:border-white/[.08] dark:bg-black/40">
        <Link
          href="/dashboard"
          className="shrink-0 text-lg font-semibold text-black dark:text-[var(--accent)] dark:[text-shadow:0_0_12px_var(--accent-glow)]"
        >
          BingusOS
        </Link>
        <TopNav />
        <form action="/search" method="get" className="order-last w-full max-w-md sm:order-none">
          <input
            type="search"
            name="q"
            placeholder="Search..."
            className="w-full rounded-full border border-black/[.08] bg-white/70 px-4 py-1.5 text-sm outline-none backdrop-blur-sm focus:border-black/40 dark:border-white/[.145] dark:bg-black/40 dark:text-zinc-50 dark:focus:border-[var(--accent)] dark:focus:shadow-[0_0_0_3px_var(--accent-glow)]"
          />
        </form>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-xs text-zinc-600 dark:text-zinc-400 md:inline">
            {user?.email}
          </span>
          <LogoutButton />
        </div>
      </header>
      <div className="led-strip hidden dark:block" />
    </div>
  );
}
