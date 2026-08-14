import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import JotBar from "@/components/jot/JotBar";

export default async function BingusThingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "life");
  const todayISO = new Date().toISOString().slice(0, 10);

  const { data: tasks } = await supabase
    .from("tasks")
    .select("id, title")
    .eq("project_id", projectId)
    .eq("due_date", todayISO)
    .order("created_at", { ascending: true });

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <div className="mx-auto w-full max-w-2xl text-center">
        <h1 className="led-underline mb-3 text-4xl font-bold tracking-tight text-black dark:text-zinc-50">
          BingusThings
        </h1>
        <p className="mx-auto mb-6 max-w-md text-sm text-zinc-500 dark:text-zinc-300">
          Tell BingusOS what you&apos;ve got planned — it&apos;ll figure out
          if it&apos;s worth remembering or something to do. This stays in
          Life only.
        </p>
        <JotBar category="life" size="lg" />

        {tasks && tasks.length > 0 && (
          <div className="mt-8 text-left">
            <h2 className="mb-2 text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-300">
              Planned for today
            </h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-zinc-400 dark:marker:text-[var(--accent)]">
              {tasks.map((task) => (
                <li key={task.id} className="text-sm text-black dark:text-zinc-50">
                  {task.title}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
