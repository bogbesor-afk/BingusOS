"use client";

import { useState, useTransition } from "react";
import ShortcutFormModal from "@/components/school/ShortcutFormModal";
import { createShortcut, deleteShortcut } from "@/lib/shortcuts-actions";
import type { Category } from "@/lib/categories";

type Shortcut = {
  id: string;
  label: string;
  url: string;
  image_url: string | null;
};

export default function ShortcutsGrid({
  shortcuts,
  category = "school",
}: {
  shortcuts: Shortcut[];
  category?: Category;
}) {
  const [adding, setAdding] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    startTransition(() => {
      deleteShortcut(id, category);
    });
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {shortcuts.map((shortcut) => (
        <a
          key={shortcut.id}
          href={shortcut.url}
          target="_blank"
          rel="noopener noreferrer"
          className="jarvis-tap group relative flex flex-col items-center gap-1.5 rounded-lg p-2 text-center"
        >
          <button
            onClick={(e) => handleDelete(e, shortcut.id)}
            disabled={isPending}
            aria-label="Remove link"
            className="absolute top-0 right-0 hidden h-5 w-5 items-center justify-center rounded-full bg-black/[.08] text-xs text-zinc-600 group-hover:flex dark:bg-white/[.1] dark:text-zinc-300"
          >
            ×
          </button>
          {shortcut.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shortcut.image_url}
              alt=""
              className="h-12 w-12 rounded-full border border-black/[.08] object-cover dark:border-white/[.145] dark:shadow-[0_0_10px_-2px_var(--accent-glow)]"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] text-sm font-semibold text-white dark:shadow-[0_0_10px_-2px_var(--accent-glow)]">
              {shortcut.label.slice(0, 1).toUpperCase()}
            </div>
          )}
          <span className="w-full truncate text-xs text-zinc-600 dark:text-zinc-400">
            {shortcut.label}
          </span>
        </a>
      ))}

      <button
        onClick={() => setAdding(true)}
        className="jarvis-tap flex flex-col items-center gap-1.5 rounded-lg p-2 text-center text-zinc-500 dark:text-zinc-400"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-black/[.15] dark:border-white/[.2]">
          +
        </div>
        <span className="text-xs">Add</span>
      </button>

      <ShortcutFormModal
        open={adding}
        onClose={() => setAdding(false)}
        action={createShortcut.bind(null, category)}
      />
    </div>
  );
}
