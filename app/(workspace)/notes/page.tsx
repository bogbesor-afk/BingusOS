import { createClient } from "@/lib/supabase/server";
import NotesClient from "@/components/notes/NotesClient";

export default async function NotesPage() {
  const supabase = await createClient();

  const [{ data: notes }, { data: projects }] = await Promise.all([
    supabase
      .from("notes")
      .select("id, title, content, project_id, created_at, projects(name)")
      .order("created_at", { ascending: false }),
    supabase.from("projects").select("id, name").order("name"),
  ]);

  return <NotesClient notes={notes ?? []} projects={projects ?? []} />;
}
