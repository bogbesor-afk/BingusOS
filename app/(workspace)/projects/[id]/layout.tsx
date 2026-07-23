import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Tabs from "@/components/ui/Tabs";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("id, name, description")
    .eq("id", id)
    .single();

  if (!project) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <div className="px-6 pt-6">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 hover:underline dark:text-zinc-500"
        >
          ← Workspace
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
      <div className="mt-4">
        <Tabs
          tabs={[
            { href: `/projects/${id}`, label: "Overview" },
            { href: `/projects/${id}/notes`, label: "Notes" },
            { href: `/projects/${id}/tasks`, label: "Tasks" },
            { href: `/projects/${id}/chat`, label: "Chat" },
          ]}
        />
      </div>
      <div className="flex flex-1 flex-col p-6">{children}</div>
    </div>
  );
}
