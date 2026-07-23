import { createClient } from "@/lib/supabase/server";
import TasksClient from "@/components/tasks/TasksClient";

export default async function ProjectTasksPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: tasks }, { data: goals }] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, title, status, due_date, goal_id")
      .eq("project_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("goals").select("id, title").order("title"),
  ]);

  return <TasksClient tasks={tasks ?? []} projectId={id} goals={goals ?? []} />;
}
