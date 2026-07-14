import { createClient } from "@/lib/supabase/server";
import TasksClient from "@/components/tasks/TasksClient";

type TaskWithProject = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  due_date: string | null;
  project_id: string | null;
  projects: { name: string } | null;
};

export default async function TasksPage() {
  const supabase = await createClient();

  const [{ data: tasks }, { data: projects }] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, title, status, due_date, project_id, projects(name)")
      .order("created_at", { ascending: false }),
    supabase.from("projects").select("id, name").order("name"),
  ]);

  // See the note in app/(workspace)/notes/page.tsx: Supabase's client types
  // this as an array without generated database types, but each task has at
  // most one project, so the real runtime shape is a single object.
  return (
    <TasksClient
      tasks={(tasks ?? []) as unknown as TaskWithProject[]}
      projects={projects ?? []}
    />
  );
}
