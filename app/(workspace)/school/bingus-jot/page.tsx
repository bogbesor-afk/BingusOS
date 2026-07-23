import { createClient } from "@/lib/supabase/server";
import { getOrCreateCategoryProject } from "@/lib/categories";
import JotBar from "@/components/jot/JotBar";
import Card from "@/components/ui/Card";

export default async function BingusJotPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const projectId = await getOrCreateCategoryProject(supabase, user!.id, "school");

  const [{ data: notes }, { data: tasks }] = await Promise.all([
    supabase
      .from("notes")
      .select("id, title, content, created_at")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("tasks")
      .select("id, title, due_date, created_at")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const recent = [
    ...(notes ?? []).map((n) => ({
      id: n.id,
      type: "note" as const,
      title: n.title || n.content?.slice(0, 60) || "Untitled",
      created_at: n.created_at,
    })),
    ...(tasks ?? []).map((t) => ({
      id: t.id,
      type: "task" as const,
      title: t.title,
      created_at: t.created_at,
    })),
  ].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

  return (
    <div className="flex flex-1 flex-col gap-6">
      <p className="text-sm text-zinc-500 dark:text-zinc-500">
        Tell BingusOS anything school-related — it&apos;ll figure out if
        it&apos;s a note or a task. This stays in School only.
      </p>
      <JotBar category="school" />

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
          Recent
        </h2>
        {recent.length === 0 ? (
          <Card className="p-4 text-sm text-zinc-600 dark:text-zinc-400">
            Nothing jotted yet.
          </Card>
        ) : (
          <div className="flex flex-col gap-2">
            {recent.slice(0, 10).map((item) => (
              <Card key={item.id} className="flex items-center gap-3 p-3">
                <span className="rounded-full bg-black/[.06] px-2 py-0.5 text-xs text-zinc-600 dark:bg-white/[.08] dark:text-zinc-400">
                  {item.type}
                </span>
                <span className="truncate text-sm text-black dark:text-zinc-50">
                  {item.title}
                </span>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
