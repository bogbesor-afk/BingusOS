import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import Link from "next/link";
import WeeklyCalendar from "@/components/school/WeeklyCalendar";
import CollegeTodo from "@/components/school/CollegeTodo";
import ShortcutsGrid from "@/components/school/ShortcutsGrid";

function weekDatesFor(offset: number): string[] {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset + offset * 7);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

export default async function CollegeBingusPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week } = await searchParams;
  const offset = Number.parseInt(week ?? "0", 10) || 0;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "school");
  const weekDates = weekDatesFor(offset);

  const [{ data: weekTasks }, { data: openTasks }, { data: shortcuts }] =
    await Promise.all([
      supabase
        .from("tasks")
        .select("id, title, status, due_date")
        .eq("project_id", projectId)
        .neq("status", "done")
        .gte("due_date", weekDates[0])
        .lte("due_date", weekDates[6]),
      supabase
        .from("tasks")
        .select("id, title, due_date, subject")
        .eq("project_id", projectId)
        .neq("status", "done")
        .order("due_date", { ascending: true, nullsFirst: false }),
      supabase
        .from("link_shortcuts")
        .select("id, label, url, image_url")
        .eq("category", "school")
        .order("created_at"),
    ]);

  const tasksByDate: Record<string, typeof weekTasks> = {};
  for (const task of weekTasks ?? []) {
    if (!task.due_date) continue;
    (tasksByDate[task.due_date] ??= []).push(task);
  }

  const groupedTodo = new Map<string, typeof openTasks>();
  for (const task of openTasks ?? []) {
    const key = task.subject || "General";
    if (!groupedTodo.has(key)) groupedTodo.set(key, []);
    groupedTodo.get(key)!.push(task);
  }
  const subjectGroups = Array.from(groupedTodo.entries()).sort(([a], [b]) =>
    a === "General" ? 1 : b === "General" ? -1 : a.localeCompare(b)
  );

  const weekLabel =
    offset === 0
      ? "This week"
      : `Week of ${new Date(weekDates[0] + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

  return (
    <div className="flex flex-1 flex-col gap-8">
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Link
            href={`/school/college-bingus?week=${offset - 1}`}
            className="jarvis-tap rounded-full border border-black/[.08] px-2 py-1 text-xs text-zinc-500 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-400 dark:hover:bg-[#1a1a1a]"
          >
            ←
          </Link>
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            {weekLabel}
          </h2>
          <Link
            href={`/school/college-bingus?week=${offset + 1}`}
            className="jarvis-tap rounded-full border border-black/[.08] px-2 py-1 text-xs text-zinc-500 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-400 dark:hover:bg-[#1a1a1a]"
          >
            →
          </Link>
          {offset !== 0 && (
            <Link
              href="/school/college-bingus"
              className="text-xs text-zinc-500 underline dark:text-zinc-400"
            >
              Back to this week
            </Link>
          )}
        </div>
        <WeeklyCalendar weekDates={weekDates} tasksByDate={tasksByDate as never} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            To do
          </h2>
          {subjectGroups.length === 0 ? (
            <div className="rounded-xl border border-black/[.08] bg-white p-6 text-center text-sm text-zinc-600 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400">
              All caught up.
            </div>
          ) : (
            subjectGroups.map(([subject, tasks]) => (
              <div key={subject} className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {subject}
                </h3>
                <CollegeTodo tasks={tasks ?? []} />
              </div>
            ))
          )}
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Quick links
          </h2>
          <ShortcutsGrid shortcuts={shortcuts ?? []} />
        </div>
      </section>
    </div>
  );
}
