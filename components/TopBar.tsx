import Link from "next/link";

export default function TopBar() {
  return (
    <div className="sticky top-0 z-30">
      <header className="border-border bg-surface/80 flex flex-nowrap items-center gap-3 border-b px-6 py-3 backdrop-blur-md">
        <Link href="/school/bingus-jot" className="jarvis-tap flex shrink-0 items-center gap-1.5">
          <span className="text-surface rounded-sm bg-[var(--accent)] px-1.5 py-0.5 text-xs font-black tracking-tight uppercase">
            Bingus
          </span>
          <span className="text-foreground text-sm font-black tracking-tight uppercase">
            School
          </span>
        </Link>
        <form action="/search" method="get" className="min-w-0 flex-1 max-w-xs">
          <input
            type="search"
            name="q"
            placeholder="Search..."
            className="border-border bg-surface/70 text-foreground placeholder:text-muted w-full min-w-0 rounded-full border px-4 py-1.5 text-sm outline-none backdrop-blur-sm focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-glow)]"
          />
        </form>
      </header>
      <div className="led-strip" />
    </div>
  );
}
