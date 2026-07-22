import { createClient } from "@/lib/supabase/server";
import ChatPanel from "@/components/chat/ChatPanel";
import { sendChatMessage } from "@/app/(workspace)/chat/actions";

export default async function ChatPage() {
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
    <div className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
        Chat
      </h1>
      <ChatPanel
        initialMessages={messages ?? []}
        action={sendChatMessage.bind(null, null)}
      />
    </div>
  );
}
