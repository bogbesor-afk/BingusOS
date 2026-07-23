import { createClient } from "@/lib/supabase/server";
import ChatPanel from "@/components/chat/ChatPanel";
import { sendChatMessage } from "@/lib/chat-actions";

export default async function ProjectChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: chat } = await supabase
    .from("chats")
    .select("id")
    .eq("project_id", id)
    .maybeSingle();

  const { data: messages } = chat
    ? await supabase
        .from("chat_messages")
        .select("id, role, content")
        .eq("chat_id", chat.id)
        .order("created_at", { ascending: true })
    : { data: [] };

  return (
    <ChatPanel
      initialMessages={messages ?? []}
      action={sendChatMessage.bind(null, id)}
      fill
    />
  );
}
