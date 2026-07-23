"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import ProjectFormModal from "@/components/projects/ProjectFormModal";
import QuickCapture from "@/components/dashboard/QuickCapture";
import {
  createProject,
  updateProject,
  deleteProject,
} from "@/app/(workspace)/projects/actions";

type Project = {
  id: string;
  name: string;
  description: string | null;
  noteCount: number;
  taskCount: number;
  openTaskCount: number;
};

export default function DashboardHub({
  projects,
  inboxNoteCount,
  inboxTaskCount,
  inboxOpenTaskCount,
}: {
  projects: Project[];
  inboxNoteCount: number;
  inboxTaskCount: number;
  inboxOpenTaskCount: number;
}) {
  const [creatingProject, setCreatingProject] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDeleteProject(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this project? This cannot be undone.")) return;
    startTransition(() => {
      deleteProject(id);
    });
  }

  function handleEditProject(e: React.MouseEvent, project: Project) {
    e.preventDefault();
    e.stopPropagation();
    setEditingProject(project);
  }

  return (
    <div className="flex flex-1 flex-col gap-8 p-8">
      <div>
        <h1 className="text-xl font-semibold text-black dark:text-zinc-50">
          Home
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
          Jot something down, or open a project. Today and Goals live in the
          top bar.
        </p>
      </div>

      <QuickCapture />

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
          Projects
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/inbox"
            className="tile-glow jarvis-tap flex flex-col gap-2 rounded-xl border border-dashed border-black/[.15] p-6 transition-colors hover:bg-black/[.02] dark:border-white/[.2] dark:hover:bg-white/[.03]"
          >
            <span className="font-medium text-black dark:text-zinc-50">
              Inbox
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-500">
              Notes and tasks that aren&apos;t attached to any project
            </span>
            <div className="mt-2 flex gap-3 text-xs text-zinc-500 dark:text-zinc-500">
              <span>{inboxNoteCount} notes</span>
              <span>
                {inboxOpenTaskCount}/{inboxTaskCount} tasks open
              </span>
            </div>
          </Link>

          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="tile-glow jarvis-tap group flex flex-col gap-2 rounded-xl border border-black/[.08] bg-white p-6 transition-all dark:border-white/[.145] dark:bg-zinc-950"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium text-black dark:text-zinc-50">
                  {project.name}
                </span>
                <div className="hidden gap-1 group-hover:flex">
                  <button
                    onClick={(e) => handleEditProject(e, project)}
                    className="rounded px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-black/[.06] dark:text-zinc-500 dark:hover:bg-white/[.08]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => handleDeleteProject(e, project.id)}
                    disabled={isPending}
                    className="rounded px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-black/[.06] dark:text-zinc-500 dark:hover:bg-white/[.08]"
                  >
                    Delete
                  </button>
                </div>
              </div>
              {project.description && (
                <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {project.description}
                </p>
              )}
              <div className="mt-2 flex gap-3 text-xs text-zinc-500 dark:text-zinc-500">
                <span>{project.noteCount} notes</span>
                <span>
                  {project.openTaskCount}/{project.taskCount} tasks open
                </span>
              </div>
            </Link>
          ))}

          <button
            onClick={() => setCreatingProject(true)}
            className="tile-glow jarvis-tap flex min-h-[140px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-black/[.15] text-zinc-500 transition-colors hover:bg-black/[.02] dark:border-white/[.2] dark:text-zinc-500 dark:hover:bg-white/[.03]"
          >
            <span className="text-2xl">+</span>
            <span className="text-sm">New project</span>
          </button>
        </div>
      </section>

      <ProjectFormModal
        open={creatingProject}
        onClose={() => setCreatingProject(false)}
        action={createProject}
      />

      {editingProject && (
        <ProjectFormModal
          open={!!editingProject}
          onClose={() => setEditingProject(null)}
          project={editingProject}
          action={updateProject.bind(null, editingProject.id)}
        />
      )}
    </div>
  );
}
