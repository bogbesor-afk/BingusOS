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
      <div className="border-border bg-foreground/[.05] h-3 w-full overflow-hidden rounded-full border">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[var(--accent-2)] to-[var(--accent)] shadow-[0_0_10px_1px_var(--accent-glow)] transition-[width] duration-500"
          style={{
            width: `${pct}%`,
            backgroundImage:
              "linear-gradient(180deg, rgba(255,255,255,.35) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,.12) 100%)," +
              "linear-gradient(90deg, var(--tw-gradient-stops))",
          }}
        />
      </div>
      <p className="text-muted text-xs">
        {label ?? `${done}/${total} done`} · {pct}%
      </p>
    </div>
  );
}
