import { createClient } from "@/lib/supabase/server";
import TasksClient from "@/components/tasks/TasksClient";

export default async function InboxTasksPage() {
  const supabase = await createClient();

  const { data: tasks } = await supabase
    .from("tasks")
    .select("id, title, status, due_date")
    .is("project_id", null)
    .order("created_at", { ascending: false });

  return <TasksClient tasks={tasks ?? []} projectId={null} />;
}
