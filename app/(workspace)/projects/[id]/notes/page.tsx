import { createClient } from "@/lib/supabase/server";
import NotesClient from "@/components/notes/NotesClient";

export default async function ProjectNotesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: notes } = await supabase
    .from("notes")
    .select("id, title, content")
    .eq("project_id", id)
    .order("created_at", { ascending: false });

  return <NotesClient notes={notes ?? []} projectId={id} />;
}
