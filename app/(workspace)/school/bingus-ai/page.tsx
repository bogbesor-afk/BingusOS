import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import ChatPanel from "@/components/chat/ChatPanel";
import { sendChatMessage } from "@/lib/chat-actions";

export default async function BingusAIPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "school");

  const { data: chat } = await supabase
    .from("chats")
    .select("id")
    .eq("project_id", projectId)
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
      action={sendChatMessage.bind(null, projectId)}
      fill
    />
  );
}
