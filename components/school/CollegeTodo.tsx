"use client";

import { useState, useTransition } from "react";
import TaskOrbCard from "@/components/tasks/TaskOrbCard";
import { toggleTaskStatus } from "@/lib/tasks-actions";
import type { Category } from "@/lib/categories";

type Task = { id: string; title: string; due_date: string | null; subject?: string | null };

export default function CollegeTodo({
  tasks,
  category = "school",
}: {
  tasks: Task[];
  category?: Category;
}) {
  const [visible, setVisible] = useState(tasks);
  const [warping, setWarping] = useState<Set<string>>(new Set());
  const [, startTransition] = useTransition();

  function handleComplete(task: Task) {
    setWarping((prev) => new Set(prev).add(task.id));
    startTransition(() => {
      toggleTaskStatus(task.id, category, true);
    });
    setTimeout(() => {
      setVisible((prev) => prev.filter((t) => t.id !== task.id));
    }, 400);
  }

  if (visible.length === 0) {
    return (
      <div className="rounded-xl border border-black/[.08] bg-white p-6 text-center text-sm text-zinc-600 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400">
        All caught up.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {visible.map((task) => (
        <TaskOrbCard
          key={task.id}
          title={task.title}
          caption={task.subject || undefined}
          done={false}
          colorVariant="purple"
          onToggle={() => handleComplete(task)}
          className={warping.has(task.id) ? "orb-warp-out" : ""}
        />
      ))}
    </div>
  );
}
