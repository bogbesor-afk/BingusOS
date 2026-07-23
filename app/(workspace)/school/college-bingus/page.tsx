import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import WeeklyCalendar from "@/components/school/WeeklyCalendar";
import CollegeTodo from "@/components/school/CollegeTodo";
import ShortcutsGrid from "@/components/school/ShortcutsGrid";
import SchoolSubjects from "@/components/school/SchoolSubjects";

function currentWeekDates(): string[] {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

export default async function CollegeBingusPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "school");
  const weekDates = currentWeekDates();

  const [{ data: weekTasks }, { data: openTasks }, { data: shortcuts }, { data: subjectRows }] =
    await Promise.all([
      supabase
        .from("tasks")
        .select("id, title, status, due_date")
        .eq("project_id", projectId)
        .gte("due_date", weekDates[0])
        .lte("due_date", weekDates[6]),
      supabase
        .from("tasks")
        .select("id, title, due_date")
        .eq("project_id", projectId)
        .neq("status", "done")
        .order("due_date", { ascending: true, nullsFirst: false }),
      supabase
        .from("link_shortcuts")
        .select("id, label, url, image_url")
        .eq("category", "school")
        .order("created_at"),
      supabase
        .from("school_subjects")
        .select("slot, name, focus_note")
        .eq("user_id", user!.id),
    ]);

  const tasksByDate: Record<string, typeof weekTasks> = {};
  for (const task of weekTasks ?? []) {
    if (!task.due_date) continue;
    (tasksByDate[task.due_date] ??= []).push(task);
  }

  const subjectsBySlot = new Map((subjectRows ?? []).map((s) => [s.slot, s]));
  const subjects = Array.from({ length: 6 }, (_, i) => {
    const slot = i + 1;
    const existing = subjectsBySlot.get(slot);
    return {
      slot,
      name: existing?.name ?? "",
      focus_note: existing?.focus_note ?? null,
    };
  });

  return (
    <div className="flex flex-1 flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          This week
        </h2>
        <WeeklyCalendar weekDates={weekDates} tasksByDate={tasksByDate as never} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-3 lg:col-span-2">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            To do
          </h2>
          <CollegeTodo tasks={openTasks ?? []} />
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Quick links
          </h2>
          <ShortcutsGrid shortcuts={shortcuts ?? []} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Subjects
        </h2>
        <SchoolSubjects subjects={subjects} />
      </section>
    </div>
  );
}
