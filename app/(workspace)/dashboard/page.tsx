import { createClient } from "@/lib/supabase/server";
import DashboardHub from "@/components/dashboard/DashboardHub";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [{ data: projects }, { data: notes }, { data: tasks }] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, description")
      .order("created_at", { ascending: false }),
    supabase.from("notes").select("project_id"),
    supabase.from("tasks").select("project_id, status"),
  ]);

  const noteCounts: Record<string, number> = {};
  let inboxNoteCount = 0;
  for (const note of notes ?? []) {
    if (note.project_id) {
      noteCounts[note.project_id] = (noteCounts[note.project_id] ?? 0) + 1;
    } else {
      inboxNoteCount++;
    }
  }

  const taskCounts: Record<string, { total: number; open: number }> = {};
  let inboxTaskCount = 0;
  let inboxOpenTaskCount = 0;
  for (const task of tasks ?? []) {
    if (task.project_id) {
      const counts = taskCounts[task.project_id] ?? { total: 0, open: 0 };
      counts.total++;
      if (task.status !== "done") counts.open++;
      taskCounts[task.project_id] = counts;
    } else {
      inboxTaskCount++;
      if (task.status !== "done") inboxOpenTaskCount++;
    }
  }

  const projectsWithCounts = (projects ?? []).map((project) => ({
    ...project,
    noteCount: noteCounts[project.id] ?? 0,
    taskCount: taskCounts[project.id]?.total ?? 0,
    openTaskCount: taskCounts[project.id]?.open ?? 0,
  }));

  return (
    <DashboardHub
      projects={projectsWithCounts}
      inboxNoteCount={inboxNoteCount}
      inboxTaskCount={inboxTaskCount}
      inboxOpenTaskCount={inboxOpenTaskCount}
    />
  );
}
