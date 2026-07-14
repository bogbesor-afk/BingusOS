"use client";

import { useState, useTransition } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

type Project = { id: string; name: string };

type Task = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  due_date: string | null;
  project_id: string | null;
};

export default function TaskFormModal({
  open,
  onClose,
  task,
  projects,
  action,
}: {
  open: boolean;
  onClose: () => void;
  task?: Task;
  projects: Project[];
  action: (formData: FormData) => Promise<void>;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await action(formData);
        onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
        {task ? "Edit task" : "New task"}
      </h2>
      <form action={handleSubmit} className="flex flex-col gap-3">
        <input
          name="title"
          required
          defaultValue={task?.title}
          placeholder="Task title"
          className="rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
        />
        <div className="flex gap-3">
          <input
            type="date"
            name="due_date"
            defaultValue={task?.due_date ?? ""}
            className="flex-1 rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
          />
          <select
            name="status"
            defaultValue={task?.status ?? "todo"}
            className="flex-1 rounded-md border border-black/[.08] bg-white px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
          >
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <select
          name="project_id"
          defaultValue={task?.project_id ?? ""}
          className="rounded-md border border-black/[.08] bg-white px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
        >
          <option value="">No project (unfiled)</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
