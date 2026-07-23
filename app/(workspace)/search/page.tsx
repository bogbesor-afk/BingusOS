import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Card from "@/components/ui/Card";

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
        <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
          Search
        </h1>
        <Card className="p-6 text-center text-zinc-600 dark:text-zinc-400">
          Type something in the search bar above to get started.
        </Card>
      </div>
    );
  }

  const supabase = await createClient();
  // Commas and parentheses have special meaning in Supabase's .or() filter
  // syntax, so strip them to keep arbitrary typed text from breaking the query.
  const safeQuery = query.replace(/[,()]/g, "");
  const pattern = `%${safeQuery}%`;

  const [{ data: projects }, { data: notes }, { data: tasks }] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, description")
      .or(`name.ilike.${pattern},description.ilike.${pattern}`),
    supabase
      .from("notes")
      .select("id, title, content, project_id")
      .or(`title.ilike.${pattern},content.ilike.${pattern}`),
    supabase
      .from("tasks")
      .select("id, title, status, project_id")
      .ilike("title", pattern),
  ]);

  const hasResults =
    (projects?.length ?? 0) + (notes?.length ?? 0) + (tasks?.length ?? 0) > 0;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
        Search results for &ldquo;{query}&rdquo;
      </h1>

      {!hasResults && (
        <Card className="p-6 text-center text-zinc-600 dark:text-zinc-400">
          No matches found.
        </Card>
      )}

      {projects && projects.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
            Projects
          </h2>
          <div className="flex flex-col gap-2">
            {projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="tile-glow p-4">
                  <p className="font-medium text-black dark:text-zinc-50">
                    {project.name}
                  </p>
                  {project.description && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {project.description}
                    </p>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {notes && notes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
            Notes
          </h2>
          <div className="flex flex-col gap-2">
            {notes.map((note) => (
              <Link
                key={note.id}
                href={
                  note.project_id
                    ? `/projects/${note.project_id}/notes`
                    : "/inbox/notes"
                }
              >
                <Card className="tile-glow p-4">
                  <p className="font-medium text-black dark:text-zinc-50">
                    {note.title || "Untitled note"}
                  </p>
                  {note.content && (
                    <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {note.content}
                    </p>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {tasks && tasks.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
            Tasks
          </h2>
          <div className="flex flex-col gap-2">
            {tasks.map((task) => (
              <Link
                key={task.id}
                href={
                  task.project_id
                    ? `/projects/${task.project_id}/tasks`
                    : "/inbox/tasks"
                }
              >
                <Card className="tile-glow flex items-center justify-between p-4">
                  <span className="text-black dark:text-zinc-50">
                    {task.title}
                  </span>
                  <span className="text-xs text-zinc-500">{task.status}</span>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
