export default function ProgressTube({
  done,
  total,
  label,
}: {
  done: number;
  total: number;
  label?: string;
}) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="h-3 w-full overflow-hidden rounded-full border border-black/[.08] bg-black/[.04] dark:border-white/[.145] dark:bg-white/[.05]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-zinc-400 to-zinc-600 transition-[width] duration-500 dark:from-[var(--accent-2)] dark:to-[var(--accent)] dark:shadow-[0_0_10px_1px_var(--accent-glow)]"
          style={{
            width: `${pct}%`,
            backgroundImage:
              "linear-gradient(180deg, rgba(255,255,255,.35) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,.12) 100%)," +
              "linear-gradient(90deg, var(--tw-gradient-stops))",
          }}
        />
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-500">
        {label ?? `${done}/${total} done`} · {pct}%
      </p>
    </div>
  );
}
