const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ProgressBars({
  dayStats,
}: {
  dayStats: { total: number; done: number }[];
}) {
  const weekTotal = dayStats.reduce((sum, d) => sum + d.total, 0);
  const weekDone = dayStats.reduce((sum, d) => sum + d.done, 0);

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-black/[.08] bg-white p-6 dark:border-white/[.145] dark:bg-zinc-950 dark:shadow-[0_0_24px_-10px_var(--accent-glow)]">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
          This week&apos;s progress
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-500">
          {weekDone}/{weekTotal} done
        </span>
      </div>
      <div className="flex h-32 items-end justify-between gap-2">
        {dayStats.map((day, i) => {
          const pct = day.total > 0 ? (day.done / day.total) * 100 : 0;
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-full w-full items-end overflow-hidden rounded-full bg-black/[.04] dark:bg-white/[.05]">
                <div
                  className="w-full rounded-full bg-gradient-to-t from-[var(--accent-2)] to-[var(--accent)] transition-[height] duration-500 dark:shadow-[0_0_10px_0_var(--accent-glow)]"
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-500">
                {DAY_LABELS[i]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
