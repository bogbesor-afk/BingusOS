import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import Link from "next/link";
import ChatPanel from "@/components/chat/ChatPanel";
import { sendChatMessage } from "@/lib/chat-actions";

export default async function BingusAIPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const { subject: subjectParam } = await searchParams;
  const subject = subjectParam || null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "school");

  const [{ data: subjectRows }, { data: chat }] = await Promise.all([
    supabase
      .from("tasks")
      .select("subject")
      .eq("project_id", projectId)
      .not("subject", "is", null),
    subject
      ? supabase
          .from("chats")
          .select("id")
          .eq("project_id", projectId)
          .eq("subject", subject)
          .maybeSingle()
      : supabase
          .from("chats")
          .select("id")
          .eq("project_id", projectId)
          .is("subject", null)
          .maybeSingle(),
  ]);

  const subjects = Array.from(
    new Set((subjectRows ?? []).map((r) => r.subject).filter(Boolean))
  ) as string[];

  const { data: messages } = chat
    ? await supabase
        .from("chat_messages")
        .select("id, role, content")
        .eq("chat_id", chat.id)
        .order("created_at", { ascending: true })
    : { data: [] };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        <Link
          href="/school/bingus-ai"
          className={`jarvis-tap rounded-full border px-3 py-1 text-xs transition-colors ${
            !subject
              ? "border-[var(--accent)]/60 text-black dark:text-zinc-50 dark:shadow-[0_0_10px_-4px_var(--accent-glow)]"
              : "border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400"
          }`}
        >
          General
        </Link>
        {subjects.map((s) => (
          <Link
            key={s}
            href={`/school/bingus-ai?subject=${encodeURIComponent(s)}`}
            className={`jarvis-tap rounded-full border px-3 py-1 text-xs transition-colors ${
              subject === s
                ? "border-[var(--accent)]/60 text-black dark:text-zinc-50 dark:shadow-[0_0_10px_-4px_var(--accent-glow)]"
                : "border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400"
            }`}
          >
            {s}
          </Link>
        ))}
      </div>

      <ChatPanel
        initialMessages={messages ?? []}
        action={sendChatMessage.bind(null, projectId, subject)}
        fill
      />
    </div>
  );
}
