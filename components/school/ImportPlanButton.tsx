"use client";

import { useState, useTransition } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { importPlan } from "@/lib/import-plan-actions";

export default function ImportPlanButton() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"link" | "pdf">("link");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  function handleClose() {
    setOpen(false);
    setError(null);
    setResult(null);
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    setResult(null);
    startTransition(async () => {
      try {
        const res = await importPlan(formData);
        setResult(`Added ${res.count} item${res.count === 1 ? "" : "s"} to your calendar.`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="jarvis-tap border-border text-muted hover:bg-foreground/[.05] rounded-full border px-3 py-1.5 text-xs font-medium"
      >
        Import a plan
      </button>

      <Modal open={open} onClose={handleClose}>
        <h2 className="text-foreground mb-1 text-lg font-semibold">
          Import a plan
        </h2>
        <p className="text-muted mb-4 text-xs">
          Paste a link to a syllabus or course page, or upload a PDF -
          BingusSchool reads it and adds a dated schedule to your calendar.
        </p>

        <div className="border-border mb-4 flex gap-1 self-start rounded-full border p-1">
          <button
            type="button"
            onClick={() => setMode("link")}
            className={`jarvis-tap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              mode === "link"
                ? "bg-foreground/[.08] text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            Link
          </button>
          <button
            type="button"
            onClick={() => setMode("pdf")}
            className={`jarvis-tap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              mode === "pdf"
                ? "bg-foreground/[.08] text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            PDF
          </button>
        </div>

        <form action={handleSubmit} className="flex flex-col gap-3">
          {mode === "link" ? (
            <input
              key="url"
              name="url"
              type="url"
              required
              placeholder="https://..."
              className="border-border bg-background text-foreground rounded-md border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
          ) : (
            <input
              key="file"
              name="file"
              type="file"
              accept="application/pdf"
              required
              className="border-border bg-background text-muted file:bg-foreground/[.08] rounded-md border px-3 py-2 text-sm outline-none file:mr-3 file:rounded-full file:border-0 file:px-3 file:py-1 file:text-xs file:font-medium"
            />
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {result && <p className="text-sm text-[var(--accent)]">{result}</p>}
          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Close
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Importing..." : "Import"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
