import { createClient } from "@/lib/supabase/server";

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ count: noteCount }, { count: taskCount }, { count: openTaskCount }] =
    await Promise.all([
      supabase
        .from("notes")
        .select("id", { count: "exact", head: true })
        .eq("project_id", id),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .eq("project_id", id),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .eq("project_id", id)
        .neq("status", "done"),
    ]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="tile-glow rounded-xl border border-black/[.08] bg-white p-6 dark:border-white/[.145] dark:bg-zinc-950">
        <p className="text-2xl font-semibold text-black dark:text-zinc-50">
          {noteCount ?? 0}
        </p>
        <p className="text-sm text-zinc-500 dark:text-zinc-500">Notes</p>
      </div>
      <div className="tile-glow rounded-xl border border-black/[.08] bg-white p-6 dark:border-white/[.145] dark:bg-zinc-950">
        <p className="text-2xl font-semibold text-black dark:text-zinc-50">
          {openTaskCount ?? 0}
        </p>
        <p className="text-sm text-zinc-500 dark:text-zinc-500">
          Open tasks (of {taskCount ?? 0})
        </p>
      </div>
      <div className="tile-glow rounded-xl border border-black/[.08] bg-white p-6 dark:border-white/[.145] dark:bg-zinc-950">
        <p className="text-sm text-zinc-500 dark:text-zinc-500">
          Use the tabs above to add notes, manage tasks, or chat with the
          assistant about this project.
        </p>
      </div>
    </div>
  );
}
