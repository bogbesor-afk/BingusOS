import Link from "next/link";

type ChatSummary = { id: string; title: string | null };

export default function BingusAISidebar({
  chats,
  activeChatId,
  viewingPrompts,
}: {
  chats: ChatSummary[];
  activeChatId: string | null;
  viewingPrompts: boolean;
}) {
  return (
    <aside className="flex w-52 shrink-0 flex-col gap-3 border-r border-black/[.08] pr-3 dark:border-white/[.145]">
      <Link
        href="/school/bingus-ai"
        className="jarvis-tap rounded-md border border-black/[.08] px-3 py-2 text-center text-xs font-medium text-black hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-50 dark:hover:bg-[#1a1a1a]"
      >
        + New chat
      </Link>

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {chats.map((chat) => (
          <Link
            key={chat.id}
            href={`/school/bingus-ai?chat=${chat.id}`}
            className={`truncate rounded-md px-2.5 py-1.5 text-xs transition-colors ${
              !viewingPrompts && activeChatId === chat.id
                ? "bg-black/[.06] font-medium text-black dark:bg-white/[.08] dark:text-zinc-50"
                : "text-zinc-600 hover:bg-black/[.04] dark:text-zinc-400 dark:hover:bg-[#1a1a1a]"
            }`}
          >
            {chat.title || "New chat"}
          </Link>
        ))}
      </div>

      <Link
        href="/school/bingus-ai?view=prompts"
        className={`jarvis-tap rounded-md px-2.5 py-1.5 text-xs transition-colors ${
          viewingPrompts
            ? "bg-black/[.06] font-medium text-black dark:bg-white/[.08] dark:text-zinc-50"
            : "text-zinc-600 hover:bg-black/[.04] dark:text-zinc-400 dark:hover:bg-[#1a1a1a]"
        }`}
      >
        BingusPrompts
      </Link>
    </aside>
  );
}
