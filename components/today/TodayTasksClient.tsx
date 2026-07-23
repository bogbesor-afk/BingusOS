"use client";

import { useState, useTransition } from "react";
import TaskOrbCard from "@/components/tasks/TaskOrbCard";
import { toggleTaskStatus } from "@/lib/tasks-actions";

type Task = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  project_id: string | null;
  projects: { name: string } | null;
};

export default function TodayTasksClient({
  tasks,
  colorVariant = "pink",
}: {
  tasks: Task[];
  colorVariant?: "pink" | "purple" | "red";
}) {
  const [visible, setVisible] = useState(tasks);
  const [warping, setWarping] = useState<Set<string>>(new Set());
  const [, startTransition] = useTransition();

  function handleComplete(task: Task) {
    setWarping((prev) => new Set(prev).add(task.id));
    startTransition(() => {
      toggleTaskStatus(task.id, task.project_id, true);
    });
    setTimeout(() => {
      setVisible((prev) => prev.filter((t) => t.id !== task.id));
    }, 400);
  }

  if (visible.length === 0) {
    return (
      <div className="rounded-xl border border-black/[.08] bg-white p-6 text-center text-sm text-zinc-600 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400">
        All clear.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {visible.map((task) => (
        <TaskOrbCard
          key={task.id}
          title={task.title}
          caption={task.projects?.name ?? "Inbox"}
          done={false}
          colorVariant={colorVariant}
          onToggle={() => handleComplete(task)}
          className={warping.has(task.id) ? "orb-warp-out" : ""}
        />
      ))}
    </div>
  );
}
