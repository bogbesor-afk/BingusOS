"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ProgressTube from "@/components/ui/ProgressTube";
import GoalFormModal from "@/components/goals/GoalFormModal";
import {
  updateGoal,
  deleteGoal,
  toggleGoalStatus,
} from "@/lib/goals-actions";
import { toggleTaskStatus } from "@/lib/tasks-actions";

type Goal = {
  id: string;
  title: string;
  description: string | null;
  target_date: string | null;
  status: "active" | "done";
};

type Task = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  project_id: string | null;
};

export default function GoalDetailClient({
  goal,
  tasks,
}: {
  goal: Goal;
  tasks: Task[];
}) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const done = tasks.filter((t) => t.status === "done").length;

  function handleDeleteGoal() {
    if (!confirm("Delete this goal? Linked tasks will stay, just unlinked."))
      return;
    startTransition(async () => {
      await deleteGoal(goal.id);
      router.push("/dashboard");
    });
  }

  function handleToggleGoalDone() {
    startTransition(() => {
      toggleGoalStatus(goal.id, goal.status !== "done");
    });
  }

  function handleToggleTask(task: Task) {
    startTransition(() => {
      toggleTaskStatus(task.id, task.project_id, task.status !== "done");
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 hover:underline dark:text-zinc-500"
        >
          ← Workspace
        </Link>
        <div className="mt-1 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
              {goal.title}
            </h1>
            {goal.description && (
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {goal.description}
              </p>
            )}
            {goal.target_date && (
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                Target: {goal.target_date}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              className="h-8 px-3 text-xs"
              onClick={handleToggleGoalDone}
              disabled={isPending}
            >
              {goal.status === "done" ? "Mark active" : "Mark done"}
            </Button>
            <Button
              variant="outline"
              className="h-8 px-3 text-xs"
              onClick={() => setEditing(true)}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              className="h-8 px-3 text-xs"
              onClick={handleDeleteGoal}
              disabled={isPending}
            >
              Delete
            </Button>
          </div>
        </div>
      </div>

      <Card className="p-6">
        <ProgressTube done={done} total={tasks.length} />
      </Card>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
          Linked tasks
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-500">
          Link a task to this goal from its Edit screen inside a project or
          the Inbox.
        </p>
        {tasks.length === 0 ? (
          <Card className="p-4 text-sm text-zinc-600 dark:text-zinc-400">
            No tasks linked to this goal yet.
          </Card>
        ) : (
          <Card className="divide-y divide-black/[.08] dark:divide-white/[.145]">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  checked={task.status === "done"}
                  onChange={() => handleToggleTask(task)}
                  className="h-4 w-4 shrink-0 rounded border-black/20 dark:border-white/20"
                />
                <span
                  className={`text-sm ${
                    task.status === "done"
                      ? "text-zinc-400 line-through dark:text-zinc-600"
                      : "text-black dark:text-zinc-50"
                  }`}
                >
                  {task.title}
                </span>
              </div>
            ))}
          </Card>
        )}
      </section>

      <GoalFormModal
        open={editing}
        onClose={() => setEditing(false)}
        goal={goal}
        action={updateGoal.bind(null, goal.id)}
      />
    </div>
  );
}
