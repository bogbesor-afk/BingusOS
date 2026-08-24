"use client";

import { useState, useTransition } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

export default function ShortcutFormModal({
  open,
  onClose,
  action,
}: {
  open: boolean;
  onClose: () => void;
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
      <h2 className="led-underline text-foreground mb-4 text-lg font-semibold">
        New link
      </h2>
      <form action={handleSubmit} className="flex flex-col gap-3">
        <input
          name="label"
          required
          placeholder="Label (e.g. Canvas)"
          className="border-border bg-background text-foreground rounded-md border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
        />
        <input
          name="url"
          required
          type="url"
          placeholder="https://..."
          className="border-border bg-background text-foreground rounded-md border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
        />
        <input
          name="image_url"
          type="url"
          placeholder="Picture URL (optional)"
          className="border-border bg-background text-foreground rounded-md border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
        />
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
