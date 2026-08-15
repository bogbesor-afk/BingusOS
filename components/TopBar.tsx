import Link from "next/link";

export default function TopBar() {
  return (
    <div className="sticky top-0 z-30">
      <header className="flex flex-nowrap items-center gap-3 border-b border-black/[.08] bg-white/80 px-6 py-3 backdrop-blur-md dark:border-white/[.08] dark:bg-black/40">
        <Link href="/school/bingus-jot" className="jarvis-tap flex shrink-0 items-center gap-1.5">
          <span className="rounded-sm bg-[var(--accent)] px-1.5 py-0.5 text-xs font-black tracking-tight text-black uppercase">
            Bingus
          </span>
          <span className="text-sm font-black tracking-tight text-black uppercase dark:text-zinc-50">
            School
          </span>
        </Link>
        <form action="/search" method="get" className="min-w-0 flex-1 max-w-xs">
          <input
            type="search"
            name="q"
            placeholder="Search..."
            className="w-full min-w-0 rounded-full border border-black/[.08] bg-white/70 px-4 py-1.5 text-sm outline-none backdrop-blur-sm focus:border-black/40 dark:border-white/[.145] dark:bg-black/40 dark:text-zinc-50 dark:placeholder:text-zinc-300 dark:focus:border-[var(--accent)] dark:focus:shadow-[0_0_0_3px_var(--accent-glow)]"
          />
        </form>
      </header>
      <div className="led-strip hidden dark:block" />
    </div>
  );
}
