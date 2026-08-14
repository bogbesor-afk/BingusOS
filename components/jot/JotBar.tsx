"use client";

import { useState, useTransition } from "react";
import { categoryCapture, type JotResult } from "@/lib/jot-actions";
import type { Category } from "@/lib/categories";

function formatShortDate(iso: string): string {
  const [, month, day] = iso.split("-");
  return `${month}/${day}`;
}

export default function JotBar({
  category,
  size = "md",
}: {
  category: Category;
  size?: "md" | "lg";
}) {
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<JotResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;

    setStatus(null);
    setError(null);

    const formData = new FormData();
    formData.set("text", value);

    startTransition(async () => {
      try {
        const result = await categoryCapture(category, formData);
        setText("");
        setStatus(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  const large = size === "lg";

  return (
    <form
      onSubmit={handleSubmit}
      className={`tile-glow flex flex-col gap-2 rounded-xl border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950 dark:shadow-[0_0_24px_-10px_var(--accent-glow)] ${
        large ? "p-5" : "p-4"
      }`}
    >
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tell BingusSchool anything..."
          className={`flex-1 rounded-md border border-black/[.08] outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus:border-[var(--accent)] dark:focus:shadow-[0_0_0_3px_var(--accent-glow)] ${
            large ? "px-4 py-3 text-base" : "px-3 py-2 text-sm"
          }`}
        />
        <button
          type="submit"
          disabled={isPending}
          className={`jarvis-tap shrink-0 rounded-md bg-foreground font-medium text-background transition-all hover:bg-[#383838] disabled:opacity-50 dark:hover:bg-[#ccc] dark:hover:shadow-[0_0_16px_-2px_var(--accent-glow)] ${
            large ? "px-5 text-base" : "h-10 px-4 text-sm"
          }`}
        >
          {isPending ? "Filing..." : "Jot it"}
        </button>
      </div>
      {status && (
        <p className="text-xs text-zinc-500 dark:text-[var(--accent)]">
          {status.title} on {formatShortDate(status.date)}
        </p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}
