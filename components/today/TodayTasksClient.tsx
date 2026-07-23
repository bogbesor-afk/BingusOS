"use client";

import { useTransition } from "react";
import Card from "@/components/ui/Card";
import { toggleTaskStatus } from "@/lib/tasks-actions";

type Task = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  project_id: string | null;
  projects: { name: string } | null;
};

export default function TodayTasksClient({ tasks }: { tasks: Task[] }) {
  const [isPending, startTransition] = useTransition();

  function handleToggle(task: Task) {
    startTransition(() => {
      toggleTaskStatus(task.id, task.project_id, task.status !== "done");
    });
  }

  return (
    <Card className="divide-y divide-black/[.08] dark:divide-white/[.145]">
      {tasks.map((task) => (
        <div key={task.id} className="flex items-center gap-3 px-4 py-3">
          <input
            type="checkbox"
            checked={task.status === "done"}
            onChange={() => handleToggle(task)}
            disabled={isPending}
            className="h-4 w-4 shrink-0 rounded border-black/20 dark:border-white/20"
          />
          <span
            className={`flex-1 text-sm ${
              task.status === "done"
                ? "text-zinc-400 line-through dark:text-zinc-600"
                : "text-black dark:text-zinc-50"
            }`}
          >
            {task.title}
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-500">
            {task.projects?.name ?? "Inbox"}
          </span>
        </div>
      ))}
    </Card>
  );
}
