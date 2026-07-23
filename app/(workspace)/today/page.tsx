import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Card from "@/components/ui/Card";
import ProgressTube from "@/components/ui/ProgressTube";
import TodayTasksClient from "@/components/today/TodayTasksClient";

type TaskWithProject = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  project_id: string | null;
  projects: { name: string } | null;
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default async function TodayPage() {
  const supabase = await createClient();
  const today = todayISO();

  const [
    { count: todayTotal },
    { count: todayDone },
    { data: todayOpenTasks },
    { data: overdueTasks },
    { data: goals },
    { data: goalTasks },
  ] = await Promise.all([
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("due_date", today),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("due_date", today)
      .eq("status", "done"),
    supabase
      .from("tasks")
      .select("id, title, status, project_id, projects(name)")
      .eq("due_date", today)
      .neq("status", "done"),
    supabase
      .from("tasks")
      .select("id, title, status, project_id, projects(name)")
      .lt("due_date", today)
      .neq("status", "done"),
    supabase
      .from("goals")
      .select("id, title, target_date")
      .eq("status", "active")
      .order("target_date"),
    supabase.from("tasks").select("goal_id, status").not("goal_id", "is", null),
  ]);

  // See the note in app/(workspace)/projects/[id]/notes/page.tsx's sibling
  // history: Supabase's client mistypes a many-to-one related-table select
  // as an array without generated database types.
  const todayList = (todayOpenTasks ?? []) as unknown as TaskWithProject[];
  const overdueList = (overdueTasks ?? []) as unknown as TaskWithProject[];

  const goalCounts: Record<string, { total: number; done: number }> = {};
  for (const task of goalTasks ?? []) {
    if (!task.goal_id) continue;
    const counts = goalCounts[task.goal_id] ?? { total: 0, done: 0 };
    counts.total++;
    if (task.status === "done") counts.done++;
    goalCounts[task.goal_id] = counts;
  }

  return (
    <div className="flex flex-1 flex-col gap-8 p-8">
      <div>
        <h1 className="text-xl font-semibold text-black dark:text-zinc-50">
          Today
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
          Tap a task when it&apos;s done — it&apos;ll vanish from the list.
        </p>
      </div>

      <Card className="p-6">
        <ProgressTube
          done={todayDone ?? 0}
          total={todayTotal ?? 0}
          label={`${todayDone ?? 0}/${todayTotal ?? 0} tasks done today`}
        />
      </Card>

      {overdueList.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-red-600 dark:text-red-400">
            Overdue
          </h2>
          <TodayTasksClient tasks={overdueList} colorVariant="red" />
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
          Due today
        </h2>
        <TodayTasksClient tasks={todayList} colorVariant="pink" />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
            Long-term goals
          </h2>
          <Link
            href="/goals"
            className="text-xs text-zinc-500 hover:underline dark:text-zinc-500"
          >
            See all →
          </Link>
        </div>
        {goals && goals.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {goals.map((goal) => {
              const counts = goalCounts[goal.id] ?? { total: 0, done: 0 };
              return (
                <Link key={goal.id} href={`/goals/${goal.id}`}>
                  <Card className="tile-glow jarvis-tap flex flex-col gap-3 p-6">
                    <span className="font-medium text-black dark:text-zinc-50">
                      {goal.title}
                    </span>
                    <ProgressTube done={counts.done} total={counts.total} />
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <Card className="p-6 text-center text-zinc-600 dark:text-zinc-400">
            No long-term goals yet.{" "}
            <Link href="/goals" className="underline">
              Add one
            </Link>
            .
          </Card>
        )}
      </section>
    </div>
  );
}
