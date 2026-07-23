"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import GoalFormModal from "@/components/goals/GoalFormModal";
import ProgressTube from "@/components/ui/ProgressTube";
import { createGoal, updateGoal, deleteGoal } from "@/lib/goals-actions";

type Goal = {
  id: string;
  title: string;
  description: string | null;
  target_date: string | null;
  taskCount: number;
  doneTaskCount: number;
};

export default function GoalsHub({ goals }: { goals: Goal[] }) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this goal? Linked tasks stay, just unlinked.")) return;
    startTransition(() => {
      deleteGoal(id);
    });
  }

  function handleEdit(e: React.MouseEvent, goal: Goal) {
    e.preventDefault();
    e.stopPropagation();
    setEditing(goal);
  }

  return (
    <div className="flex flex-1 flex-col gap-8 p-8">
      <div>
        <h1 className="text-xl font-semibold text-black dark:text-zinc-50">
          Goals
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
          Long-term targets. Link tasks to a goal from that task&apos;s Edit
          screen to track progress.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => (
          <Link
            key={goal.id}
            href={`/goals/${goal.id}`}
            className="tile-glow jarvis-tap group flex flex-col gap-4 rounded-xl border border-black/[.08] bg-white p-6 transition-all dark:border-white/[.145] dark:bg-zinc-950"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium text-black dark:text-zinc-50">
                {goal.title}
              </span>
              <div className="hidden gap-1 group-hover:flex">
                <button
                  onClick={(e) => handleEdit(e, goal)}
                  className="rounded px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-black/[.06] dark:text-zinc-500 dark:hover:bg-white/[.08]"
                >
                  Edit
                </button>
                <button
                  onClick={(e) => handleDelete(e, goal.id)}
                  disabled={isPending}
                  className="rounded px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-black/[.06] dark:text-zinc-500 dark:hover:bg-white/[.08]"
                >
                  Delete
                </button>
              </div>
            </div>
            {goal.target_date && (
              <span className="text-xs text-zinc-500 dark:text-zinc-500">
                Target: {goal.target_date}
              </span>
            )}
            <ProgressTube done={goal.doneTaskCount} total={goal.taskCount} />
          </Link>
        ))}

        <button
          onClick={() => setCreating(true)}
          className="tile-glow jarvis-tap flex min-h-[140px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-black/[.15] text-zinc-500 transition-colors hover:bg-black/[.02] dark:border-white/[.2] dark:text-zinc-500 dark:hover:bg-white/[.03]"
        >
          <span className="text-2xl">+</span>
          <span className="text-sm">New goal</span>
        </button>
      </div>

      <GoalFormModal
        open={creating}
        onClose={() => setCreating(false)}
        action={createGoal}
      />

      {editing && (
        <GoalFormModal
          open={!!editing}
          onClose={() => setEditing(null)}
          goal={editing}
          action={updateGoal.bind(null, editing.id)}
        />
      )}
    </div>
  );
}
