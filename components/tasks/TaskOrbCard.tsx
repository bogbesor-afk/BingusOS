const COLOR_MAP = {
  pink: "from-[var(--accent)] to-emerald-200",
  purple: "from-[var(--accent-2)] to-stone-300",
  red: "from-stone-600 to-[var(--accent-2)]",
};

export default function TaskOrbCard({
  title,
  caption,
  done,
  colorVariant = "pink",
  onToggle,
  className = "",
}: {
  title: string;
  caption?: string;
  done: boolean;
  colorVariant?: "pink" | "purple" | "red";
  onToggle: () => void;
  className?: string;
}) {
  return (
    <div
      className={`jarvis-tap border-border bg-surface flex items-center gap-3 rounded-xl border p-4 ${className}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label={done ? "Mark not done" : "Mark done"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br shadow-[0_0_14px_-2px_var(--accent-glow)] ${COLOR_MAP[colorVariant]}`}
      >
        {done && (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 13 4 4L19 7" />
          </svg>
        )}
      </button>
      <div className="flex flex-1 flex-col overflow-hidden">
        <span
          className={`truncate text-sm ${
            done ? "text-muted line-through" : "text-foreground"
          }`}
        >
          {title}
        </span>
        {caption && (
          <span className="text-muted truncate text-xs">
            {caption}
          </span>
        )}
      </div>
    </div>
  );
}
