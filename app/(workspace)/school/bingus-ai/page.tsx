import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import { redirect } from "next/navigation";
import ChatPanel from "@/components/chat/ChatPanel";
import PromptLibrary from "@/components/school/PromptLibrary";
import BingusAISidebar from "@/components/school/BingusAISidebar";
import { sendMessageToChat, createChat } from "@/lib/chat-actions";

export default async function BingusAIPage({
  searchParams,
}: {
  searchParams: Promise<{ chat?: string; view?: string }>;
}) {
  const { chat: chatId, view } = await searchParams;
  const viewingPrompts = view === "prompts";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "school");

  // No chat selected and not viewing prompts: start a fresh conversation
  // and land on its URL, so every subsequent message in this session goes
  // to the same chat instead of creating a new one each time.
  if (!chatId && !viewingPrompts) {
    const newChatId = await createChat(projectId);
    redirect(`/school/bingus-ai?chat=${newChatId}`);
  }

  const { data: chatList } = await supabase
    .from("chats")
    .select("id, title")
    .eq("project_id", projectId)
    .not("title", "is", null)
    .order("created_at", { ascending: false });

  const sidebar = (
    <BingusAISidebar
      chats={chatList ?? []}
      activeChatId={chatId ?? null}
      viewingPrompts={viewingPrompts}
    />
  );

  const messages = viewingPrompts
    ? []
    : (
        await supabase
          .from("chat_messages")
          .select("id, role, content")
          .eq("chat_id", chatId!)
          .order("created_at", { ascending: true })
      ).data;

  return (
    <div className="flex min-h-0 flex-1 gap-6 rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
      {sidebar}
      {viewingPrompts ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <PromptLibrary />
        </div>
      ) : (
        <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col">
          <ChatPanel
            initialMessages={messages ?? []}
            action={sendMessageToChat.bind(null, chatId!)}
            fill
            bare
          />
        </div>
      )}
    </div>
  );
}
