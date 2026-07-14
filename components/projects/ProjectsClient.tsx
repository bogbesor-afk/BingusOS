"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ProjectFormModal from "@/components/projects/ProjectFormModal";
import {
  createProject,
  updateProject,
  deleteProject,
} from "@/app/(workspace)/projects/actions";

type Project = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export default function ProjectsClient({ projects }: { projects: Project[] }) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string) {
    if (!confirm("Delete this project? This cannot be undone.")) return;
    startTransition(() => {
      deleteProject(id);
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
          Projects
        </h1>
        <Button onClick={() => setCreating(true)}>New project</Button>
      </div>

      {projects.length === 0 ? (
        <Card className="p-6 text-center text-zinc-600 dark:text-zinc-400">
          No projects yet. Create your first one to get started.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="flex flex-col gap-2 p-6">
              <Link
                href={`/projects/${project.id}`}
                className="font-medium text-black hover:underline dark:text-zinc-50"
              >
                {project.name}
              </Link>
              {project.description && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {project.description}
                </p>
              )}
              <div className="mt-2 flex gap-2">
                <Button
                  variant="outline"
                  className="h-8 px-3 text-xs"
                  onClick={() => setEditing(project)}
                >
                  Edit
                </Button>
                <Button
                  variant="outline"
                  className="h-8 px-3 text-xs"
                  disabled={isPending}
                  onClick={() => handleDelete(project.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ProjectFormModal
        open={creating}
        onClose={() => setCreating(false)}
        action={createProject}
      />

      {editing && (
        <ProjectFormModal
          open={!!editing}
          onClose={() => setEditing(null)}
          project={editing}
          action={updateProject.bind(null, editing.id)}
        />
      )}
    </div>
  );
}
