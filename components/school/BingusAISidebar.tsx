import Link from "next/link";

type ChatSummary = { id: string; title: string | null };

export default function BingusAISidebar({
  chats,
  activeChatId,
  viewingPrompts,
  basePath,
  showPromptsLink = true,
}: {
  chats: ChatSummary[];
  activeChatId: string | null;
  viewingPrompts: boolean;
  basePath: string;
  showPromptsLink?: boolean;
}) {
  return (
    <aside className="flex w-56 shrink-0 flex-col gap-3 border-r border-black/[.06] pr-4 dark:border-white/[.08]">
      {showPromptsLink && (
        <Link
          href={`${basePath}?view=prompts`}
          className={`jarvis-tap rounded-md border px-3 py-2 text-center text-xs font-medium transition-colors ${
            viewingPrompts
              ? "border-[var(--accent)]/60 text-black dark:text-zinc-50 dark:shadow-[0_0_10px_-4px_var(--accent-glow)]"
              : "border-black/[.08] text-black hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-50 dark:hover:bg-white/[.06]"
          }`}
        >
          BingusPrompts
        </Link>
      )}

      <Link
        href={basePath}
        className="jarvis-tap rounded-md border border-black/[.08] px-3 py-2 text-center text-xs font-medium text-black hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-50 dark:hover:bg-white/[.06]"
      >
        + New chat
      </Link>

      <div className="mt-1 flex flex-1 flex-col gap-1.5 overflow-y-auto">
        {chats.length > 0 && (
          <span className="px-1 text-[11px] font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-500">
            Chats
          </span>
        )}
        {chats.map((chat) => {
          const active = !viewingPrompts && activeChatId === chat.id;
          return (
            <Link
              key={chat.id}
              href={`${basePath}?chat=${chat.id}`}
              className={`jarvis-tap truncate rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
                active
                  ? "border-[var(--accent)]/60 bg-black/[.04] font-medium text-black dark:bg-white/[.08] dark:text-zinc-50 dark:shadow-[0_0_8px_-3px_var(--accent-glow)]"
                  : "border-black/[.06] text-zinc-700 hover:bg-black/[.04] dark:border-white/[.08] dark:text-zinc-300 dark:hover:bg-white/[.06]"
              }`}
            >
              {chat.title || "New chat"}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
