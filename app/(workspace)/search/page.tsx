import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Card from "@/components/ui/Card";
import type { Category } from "@/lib/categories";

type NoteResult = {
  id: string;
  title: string | null;
  content: string | null;
  projects: { category: Category } | null;
};

type TaskResult = {
  id: string;
  title: string;
  status: string;
  projects: { category: Category } | null;
};

function categoryHref(kind: "note" | "task") {
  return kind === "task" ? "/school/college-bingus" : "/school/bingus-jot";
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  if (!query) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <h1 className="text-lg font-semibold text-foreground">
          Search
        </h1>
        <Card className="p-6 text-center text-muted">
          Type something in the search bar above to get started.
        </Card>
      </div>
    );
  }

  const supabase = createAdminClient();
  // Commas and parentheses have special meaning in Supabase's .or() filter
  // syntax, so strip them to keep arbitrary typed text from breaking the query.
  const safeQuery = query.replace(/[,()]/g, "");
  const pattern = `%${safeQuery}%`;

  const [{ data: notesRaw }, { data: tasksRaw }] = await Promise.all([
    supabase
      .from("notes")
      .select("id, title, content, projects(category)")
      .or(`title.ilike.${pattern},content.ilike.${pattern}`),
    supabase
      .from("tasks")
      .select("id, title, status, projects(category)")
      .ilike("title", pattern),
  ]);

  // Supabase's client types a related-table select as an array without
  // generated database types, but each note/task has exactly one project.
  const notes = (notesRaw ?? []) as unknown as NoteResult[];
  const tasks = (tasksRaw ?? []) as unknown as TaskResult[];

  const hasResults = notes.length + tasks.length > 0;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-lg font-semibold text-foreground">
        Search results for &ldquo;{query}&rdquo;
      </h1>

      {!hasResults && (
        <Card className="p-6 text-center text-muted">
          No matches found.
        </Card>
      )}

      {notes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-muted text-sm font-medium">
            Notes
          </h2>
          <div className="flex flex-col gap-2">
            {notes.map((note) => (
              <Link
                key={note.id}
                href={categoryHref("note")}
              >
                <Card className="tile-glow p-4">
                  <p className="font-medium text-foreground">
                    {note.title || "Untitled note"}
                  </p>
                  {note.content && (
                    <p className="line-clamp-2 text-sm text-muted">
                      {note.content}
                    </p>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {tasks.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-muted text-sm font-medium">
            Tasks
          </h2>
          <div className="flex flex-col gap-2">
            {tasks.map((task) => (
              <Link
                key={task.id}
                href={categoryHref("task")}
              >
                <Card className="tile-glow flex items-center justify-between p-4">
                  <span className="text-foreground">
                    {task.title}
                  </span>
                  <span className="text-muted text-xs">{task.status}</span>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
