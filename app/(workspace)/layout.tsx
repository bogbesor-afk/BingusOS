import TopBar from "@/components/TopBar";
import ChatDrawer from "@/components/chat/ChatDrawer";
import { createClient } from "@/lib/supabase/server";
import { sendChatMessage } from "@/lib/chat-actions";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: chat } = await supabase
    .from("chats")
    .select("id")
    .eq("user_id", user!.id)
    .is("project_id", null)
    .maybeSingle();

  const { data: messages } = chat
    ? await supabase
        .from("chat_messages")
        .select("id, role, content")
        .eq("chat_id", chat.id)
        .order("created_at", { ascending: true })
    : { data: [] };

  return (
    <div className="flex flex-1 flex-col">
      <TopBar />
      <main className="dot-grid flex flex-1 flex-col bg-zinc-50 dark:bg-black">
        {children}
      </main>
      <ChatDrawer
        initialMessages={messages ?? []}
        action={sendChatMessage.bind(null, null)}
      />
    </div>
  );
}
