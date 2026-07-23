import { createClient } from "@/lib/supabase/server";
import DashboardHub from "@/components/dashboard/DashboardHub";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const today = todayISO();

  const [
    { data: projects },
    { data: notes },
    { data: tasks },
    { data: goals },
    { data: goalTasks },
    { data: todayTasks },
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, description")
      .order("created_at", { ascending: false }),
    supabase.from("notes").select("project_id"),
    supabase.from("tasks").select("project_id, status"),
    supabase
      .from("goals")
      .select("id, title, description, target_date")
      .eq("status", "active")
      .order("created_at", { ascending: false }),
    supabase.from("tasks").select("goal_id, status").not("goal_id", "is", null),
    supabase.from("tasks").select("status").eq("due_date", today),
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

  const goalCounts: Record<string, { total: number; done: number }> = {};
  for (const task of goalTasks ?? []) {
    if (!task.goal_id) continue;
    const counts = goalCounts[task.goal_id] ?? { total: 0, done: 0 };
    counts.total++;
    if (task.status === "done") counts.done++;
    goalCounts[task.goal_id] = counts;
  }

  const goalsWithCounts = (goals ?? []).map((goal) => ({
    ...goal,
    taskCount: goalCounts[goal.id]?.total ?? 0,
    doneTaskCount: goalCounts[goal.id]?.done ?? 0,
  }));

  const todayDone = (todayTasks ?? []).filter((t) => t.status === "done").length;

  return (
    <DashboardHub
      projects={projectsWithCounts}
      inboxNoteCount={inboxNoteCount}
      inboxTaskCount={inboxTaskCount}
      inboxOpenTaskCount={inboxOpenTaskCount}
      goals={goalsWithCounts}
      todayDone={todayDone}
      todayTotal={todayTasks?.length ?? 0}
    />
  );
}
