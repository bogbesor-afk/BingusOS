import { createClient } from "@/lib/supabase/server";
import GoalsHub from "@/components/goals/GoalsHub";

export default async function GoalsPage() {
  const supabase = await createClient();

  const [{ data: goals }, { data: goalTasks }] = await Promise.all([
    supabase
      .from("goals")
      .select("id, title, description, target_date")
      .eq("status", "active")
      .order("created_at", { ascending: false }),
    supabase.from("tasks").select("goal_id, status").not("goal_id", "is", null),
  ]);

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

  return <GoalsHub goals={goalsWithCounts} />;
}
