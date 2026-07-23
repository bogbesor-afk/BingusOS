"use client";

import { useState, useTransition } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

type Goal = {
  id: string;
  title: string;
  description: string | null;
  target_date: string | null;
};

export default function GoalFormModal({
  open,
  onClose,
  goal,
  action,
}: {
  open: boolean;
  onClose: () => void;
  goal?: Goal;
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
        {goal ? "Edit goal" : "New long-term goal"}
      </h2>
      <form action={handleSubmit} className="flex flex-col gap-3">
        <input
          name="title"
          required
          defaultValue={goal?.title}
          placeholder="Goal title"
          className="rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
        />
        <textarea
          name="description"
          defaultValue={goal?.description ?? ""}
          placeholder="Description (optional)"
          rows={3}
          className="rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
        />
        <div>
          <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-500">
            Target date (optional)
          </label>
          <input
            type="date"
            name="target_date"
            defaultValue={goal?.target_date ?? ""}
            className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
          />
        </div>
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
