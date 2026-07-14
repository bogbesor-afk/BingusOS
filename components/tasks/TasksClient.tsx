"use client";

import { useState, useTransition } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import TaskFormModal from "@/components/tasks/TaskFormModal";
import {
  createTask,
  updateTask,
  deleteTask,
  toggleTaskStatus,
} from "@/app/(workspace)/tasks/actions";

type Project = { id: string; name: string };

type Task = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  due_date: string | null;
  project_id: string | null;
  projects: { name: string } | null;
};

export default function TasksClient({
  tasks,
  projects,
}: {
  tasks: Task[];
  projects: Project[];
}) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggle(task: Task) {
    startTransition(() => {
      toggleTaskStatus(task.id, task.status !== "done");
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this task? This cannot be undone.")) return;
    startTransition(() => {
      deleteTask(id);
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
          Tasks
        </h1>
        <Button onClick={() => setCreating(true)}>New task</Button>
      </div>

      {tasks.length === 0 ? (
        <Card className="p-6 text-center text-zinc-600 dark:text-zinc-400">
          No tasks yet. Add your first one to get started.
        </Card>
      ) : (
        <Card className="divide-y divide-black/[.08] dark:divide-white/[.145]">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-center gap-3 px-4 py-3">
              <input
                type="checkbox"
                checked={task.status === "done"}
                onChange={() => handleToggle(task)}
                className="h-4 w-4 shrink-0 rounded border-black/20 dark:border-white/20"
              />
              <div className="flex flex-1 flex-col">
                <span
                  className={`text-sm ${
                    task.status === "done"
                      ? "text-zinc-400 line-through dark:text-zinc-600"
                      : "text-black dark:text-zinc-50"
                  }`}
                >
                  {task.title}
                </span>
                {(task.due_date || task.projects || task.status === "in_progress") && (
                  <div className="flex gap-2 text-xs text-zinc-500 dark:text-zinc-500">
                    {task.due_date && <span>Due {task.due_date}</span>}
                    {task.status === "in_progress" && <span>In progress</span>}
                    {task.projects && <span>{task.projects.name}</span>}
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                className="h-8 px-3 text-xs"
                onClick={() => setEditing(task)}
              >
                Edit
              </Button>
              <Button
                variant="outline"
                className="h-8 px-3 text-xs"
                disabled={isPending}
                onClick={() => handleDelete(task.id)}
              >
                Delete
              </Button>
            </div>
          ))}
        </Card>
      )}

      <TaskFormModal
        open={creating}
        onClose={() => setCreating(false)}
        projects={projects}
        action={createTask}
      />

      {editing && (
        <TaskFormModal
          open={!!editing}
          onClose={() => setEditing(null)}
          task={editing}
          projects={projects}
          action={updateTask.bind(null, editing.id)}
        />
      )}
    </div>
  );
}
