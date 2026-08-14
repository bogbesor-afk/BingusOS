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
      <header className="flex flex-nowrap items-center gap-3 border-b border-black/[.08] bg-white/80 px-6 py-3 backdrop-blur-md dark:border-white/[.08] dark:bg-black/40">
        <Link href="/dashboard" className="jarvis-tap flex shrink-0 items-center gap-1.5">
          <span className="rounded-sm bg-[var(--accent)] px-1.5 py-0.5 text-xs font-black tracking-tight text-black uppercase">
            Bingus
          </span>
          <span className="text-sm font-black tracking-tight text-black uppercase dark:text-zinc-50">
            OS
          </span>
        </Link>
        <TopNav />
        <form action="/search" method="get" className="min-w-0 flex-1 max-w-xs">
          <input
            type="search"
            name="q"
            placeholder="Search..."
            className="w-full min-w-0 rounded-full border border-black/[.08] bg-white/70 px-4 py-1.5 text-sm outline-none backdrop-blur-sm focus:border-black/40 dark:border-white/[.145] dark:bg-black/40 dark:text-zinc-50 dark:placeholder:text-zinc-300 dark:focus:border-[var(--accent)] dark:focus:shadow-[0_0_0_3px_var(--accent-glow)]"
          />
        </form>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-xs text-white md:inline">
            {user?.email}
          </span>
          <Link
            href="/settings"
            aria-label="Settings"
            className="jarvis-tap flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 hover:bg-black/[.04] dark:text-zinc-400 dark:hover:bg-white/[.08]"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
          </Link>
          <LogoutButton />
        </div>
      </header>
      <div className="led-strip hidden dark:block" />
    </div>
  );
}
