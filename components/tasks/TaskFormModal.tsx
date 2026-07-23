"use client";

import { useState, useTransition } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

type Goal = { id: string; title: string };

type Task = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  due_date: string | null;
  goal_id?: string | null;
};

export default function TaskFormModal({
  open,
  onClose,
  task,
  goals,
  action,
}: {
  open: boolean;
  onClose: () => void;
  task?: Task;
  goals: Goal[];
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
        {goals.length > 0 && (
          <div>
            <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-500">
              Link to a long-term goal (optional)
            </label>
            <select
              name="goal_id"
              defaultValue={task?.goal_id ?? ""}
              className="w-full rounded-md border border-black/[.08] bg-white px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
            >
              <option value="">Not linked to a goal</option>
              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.title}
                </option>
              ))}
            </select>
          </div>
        )}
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
