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
        className="jarvis-tap rounded-full border border-black/[.08] px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
      >
        Import a plan
      </button>

      <Modal open={open} onClose={handleClose}>
        <h2 className="mb-1 text-lg font-semibold text-black dark:text-zinc-50">
          Import a plan
        </h2>
        <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
          Paste a link to a syllabus or course page, or upload a PDF -
          BingusSchool reads it and adds a dated schedule to your calendar.
        </p>

        <div className="mb-4 flex gap-1 self-start rounded-full border border-black/[.08] p-1 dark:border-white/[.145]">
          <button
            type="button"
            onClick={() => setMode("link")}
            className={`jarvis-tap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              mode === "link"
                ? "bg-black/[.06] text-black dark:bg-white/[.08] dark:text-zinc-50"
                : "text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            Link
          </button>
          <button
            type="button"
            onClick={() => setMode("pdf")}
            className={`jarvis-tap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              mode === "pdf"
                ? "bg-black/[.06] text-black dark:bg-white/[.08] dark:text-zinc-50"
                : "text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-200"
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
              className="rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
            />
          ) : (
            <input
              key="file"
              name="file"
              type="file"
              accept="application/pdf"
              required
              className="rounded-md border border-black/[.08] px-3 py-2 text-sm text-zinc-600 outline-none file:mr-3 file:rounded-full file:border-0 file:bg-black/[.06] file:px-3 file:py-1 file:text-xs file:font-medium dark:border-white/[.145] dark:bg-black dark:text-zinc-300 dark:file:bg-white/[.1]"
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
