import { createClient } from "@/lib/supabase/server";
import NotesClient from "@/components/notes/NotesClient";

export default async function InboxNotesPage() {
  const supabase = await createClient();

  const { data: notes } = await supabase
    .from("notes")
    .select("id, title, content")
    .is("project_id", null)
    .order("created_at", { ascending: false });

  return <NotesClient notes={notes ?? []} projectId={null} />;
}
