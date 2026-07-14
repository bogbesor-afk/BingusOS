import { createClient } from "@/lib/supabase/server";
import NotesClient from "@/components/notes/NotesClient";

type NoteWithProject = {
  id: string;
  title: string | null;
  content: string | null;
  project_id: string | null;
  created_at: string;
  projects: { name: string } | null;
};

export default async function NotesPage() {
  const supabase = await createClient();

  const [{ data: notes }, { data: projects }] = await Promise.all([
    supabase
      .from("notes")
      .select("id, title, content, project_id, created_at, projects(name)")
      .order("created_at", { ascending: false }),
    supabase.from("projects").select("id, name").order("name"),
  ]);

  // Without generated database types, Supabase's client always types a
  // related-table select as an array, even for a many-to-one link like this
  // one (each note has at most one project). At runtime it's a single object.
  return (
    <NotesClient
      notes={(notes ?? []) as unknown as NoteWithProject[]}
      projects={projects ?? []}
    />
  );
}
