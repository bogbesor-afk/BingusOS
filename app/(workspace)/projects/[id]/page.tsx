import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import ChatPanel from "@/components/chat/ChatPanel";
import { sendChatMessage } from "@/app/(workspace)/chat/actions";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: project }, { data: notes }, { data: tasks }, { data: chat }] =
    await Promise.all([
      supabase.from("projects").select("id, name, description").eq("id", id).single(),
      supabase
        .from("notes")
        .select("id, title, content")
        .eq("project_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("tasks")
        .select("id, title, status, due_date")
        .eq("project_id", id)
        .order("created_at", { ascending: false }),
      supabase.from("chats").select("id").eq("project_id", id).maybeSingle(),
    ]);

  if (!project) notFound();

  const { data: chatMessages } = chat
    ? await supabase
        .from("chat_messages")
        .select("id, role, content")
        .eq("chat_id", chat.id)
        .order("created_at", { ascending: true })
    : { data: [] };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <Link
          href="/projects"
          className="text-sm text-zinc-500 hover:underline dark:text-zinc-500"
        >
          ← All projects
        </Link>
        <h1 className="mt-1 text-lg font-semibold text-black dark:text-zinc-50">
          {project.name}
        </h1>
        {project.description && (
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {project.description}
          </p>
        )}
      </div>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
            Notes
          </h2>
          <Link
            href="/notes"
            className="text-xs text-zinc-500 hover:underline dark:text-zinc-500"
          >
            Manage notes →
          </Link>
        </div>
        {notes && notes.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {notes.map((note) => (
              <Card key={note.id} className="p-4">
                <p className="font-medium text-black dark:text-zinc-50">
                  {note.title || "Untitled note"}
                </p>
                {note.content && (
                  <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {note.content}
                  </p>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-4 text-sm text-zinc-600 dark:text-zinc-400">
            No notes attached to this project yet.
          </Card>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
            Tasks
          </h2>
          <Link
            href="/tasks"
            className="text-xs text-zinc-500 hover:underline dark:text-zinc-500"
          >
            Manage tasks →
          </Link>
        </div>
        {tasks && tasks.length > 0 ? (
          <Card className="divide-y divide-black/[.08] dark:divide-white/[.145]">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <span
                  className={`text-sm ${
                    task.status === "done"
                      ? "text-zinc-400 line-through dark:text-zinc-600"
                      : "text-black dark:text-zinc-50"
                  }`}
                >
                  {task.title}
                </span>
                <span className="text-xs text-zinc-500">
                  {task.due_date ? `Due ${task.due_date}` : task.status}
                </span>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="p-4 text-sm text-zinc-600 dark:text-zinc-400">
            No tasks attached to this project yet.
          </Card>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
          Chat about this project
        </h2>
        <ChatPanel
          initialMessages={chatMessages ?? []}
          action={sendChatMessage.bind(null, id)}
        />
      </section>
    </div>
  );
}
