import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import Link from "next/link";
import WeeklyCalendar from "@/components/school/WeeklyCalendar";
import MonthCalendar from "@/components/school/MonthCalendar";
import CollegeTodo from "@/components/school/CollegeTodo";
import ShortcutsGrid from "@/components/school/ShortcutsGrid";
import { localISODate } from "@/lib/dates";

function weekDatesFor(offset: number): string[] {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset + offset * 7);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return localISODate(d);
  });
}

function monthRangeFor(offset: number) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const year = target.getFullYear();
  const month = target.getMonth(); // 0-indexed
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = target.getDay(); // 0 = Sunday
  const leadingBlanks = firstWeekday === 0 ? 6 : firstWeekday - 1; // Monday-first grid
  const startISO = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const endISO = `${year}-${String(month + 1).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;
  const label = target.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  return { year, month, daysInMonth, leadingBlanks, startISO, endISO, label };
}

function dateHeading(dateKey: string, todayISO: string): string {
  if (dateKey === "no-date") return "No date";
  if (dateKey === todayISO) return "Today";
  const d = new Date(`${dateKey}T00:00:00`);
  const weekday = d.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  return `${weekday} ${monthDay}`;
}

export default async function CollegeBingusPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; view?: string; month?: string }>;
}) {
  const { week, view, month: monthParam } = await searchParams;
  const offset = Number.parseInt(week ?? "0", 10) || 0;
  const monthOffset = Number.parseInt(monthParam ?? "0", 10) || 0;
  const isMonthView = view === "month";
  const todayISO = localISODate(new Date());

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "school");
  const weekDates = weekDatesFor(offset);
  const monthRange = isMonthView ? monthRangeFor(monthOffset) : null;

  const [{ data: weekTasks }, { data: monthTasks }, { data: openTasks }, { data: shortcuts }] =
    await Promise.all([
      supabase
        .from("tasks")
        .select("id, title, status, due_date")
        .eq("project_id", projectId)
        .gte("due_date", weekDates[0])
        .lte("due_date", weekDates[6]),
      monthRange
        ? supabase
            .from("tasks")
            .select("id, title, status, due_date")
            .eq("project_id", projectId)
            .gte("due_date", monthRange.startISO)
            .lte("due_date", monthRange.endISO)
        : Promise.resolve({ data: null }),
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

  const monthTasksByDate: Record<string, typeof monthTasks> = {};
  for (const task of monthTasks ?? []) {
    if (!task.due_date) continue;
    (monthTasksByDate[task.due_date] ??= []).push(task);
  }

  const groupedTodo = new Map<string, typeof openTasks>();
  for (const task of openTasks ?? []) {
    const key = task.due_date || "no-date";
    if (!groupedTodo.has(key)) groupedTodo.set(key, []);
    groupedTodo.get(key)!.push(task);
  }
  const dateGroups = Array.from(groupedTodo.entries());

  const weekLabel =
    offset === 0
      ? "This week"
      : `Week of ${new Date(weekDates[0] + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

  return (
    <div className="flex flex-1 flex-col gap-8">
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {!isMonthView && (
              <>
                <Link
                  href={`/school/college-bingus?week=${offset - 1}`}
                  className="jarvis-tap rounded-full border border-black/[.08] px-2 py-1 text-xs text-zinc-500 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-[#1a1a1a]"
                >
                  ←
                </Link>
                <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-300">
                  {weekLabel}
                </h2>
                <Link
                  href={`/school/college-bingus?week=${offset + 1}`}
                  className="jarvis-tap rounded-full border border-black/[.08] px-2 py-1 text-xs text-zinc-500 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-[#1a1a1a]"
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
              </>
            )}
          </div>
          <div className="flex gap-1 self-start rounded-full border border-black/[.08] p-1 dark:border-white/[.145]">
            <Link
              href="/school/college-bingus"
              className={`jarvis-tap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                !isMonthView
                  ? "bg-black/[.06] text-black dark:bg-white/[.08] dark:text-zinc-50"
                  : "text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              Week
            </Link>
            <Link
              href="/school/college-bingus?view=month"
              className={`jarvis-tap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                isMonthView
                  ? "bg-black/[.06] text-black dark:bg-white/[.08] dark:text-zinc-50"
                  : "text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              Month
            </Link>
          </div>
        </div>
        {isMonthView && monthRange ? (
          <MonthCalendar
            year={monthRange.year}
            month={monthRange.month}
            daysInMonth={monthRange.daysInMonth}
            leadingBlanks={monthRange.leadingBlanks}
            tasksByDate={monthTasksByDate as never}
            label={monthRange.label}
            offset={monthOffset}
            basePath="/school/college-bingus"
          />
        ) : (
          <WeeklyCalendar weekDates={weekDates} tasksByDate={tasksByDate as never} />
        )}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <h2 className="led-underline text-lg font-semibold text-black dark:text-white">
            To do
          </h2>
          {dateGroups.length === 0 ? (
            <div className="rounded-xl border border-black/[.08] bg-white p-6 text-center text-sm text-zinc-600 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400">
              All caught up.
            </div>
          ) : (
            dateGroups.map(([dateKey, tasks]) => (
              <div key={dateKey} className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {dateHeading(dateKey, todayISO)}
                </h3>
                <CollegeTodo tasks={tasks ?? []} />
              </div>
            ))
          )}
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-300">
            Quick links
          </h2>
          <ShortcutsGrid shortcuts={shortcuts ?? []} />
        </div>
      </section>
    </div>
  );
}
