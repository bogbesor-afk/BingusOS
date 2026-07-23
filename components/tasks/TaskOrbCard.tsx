const COLOR_MAP = {
  pink: "from-[var(--accent)] to-pink-300",
  purple: "from-[var(--accent-2)] to-purple-300",
  red: "from-rose-500 to-red-300",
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
      className={`jarvis-tap flex items-center gap-3 rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950 ${className}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label={done ? "Mark not done" : "Mark done"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${COLOR_MAP[colorVariant]} dark:shadow-[0_0_14px_-2px_var(--accent-glow)]`}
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
            done
              ? "text-zinc-400 line-through dark:text-zinc-600"
              : "text-black dark:text-zinc-50"
          }`}
        >
          {title}
        </span>
        {caption && (
          <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            {caption}
          </span>
        )}
      </div>
    </div>
  );
}
