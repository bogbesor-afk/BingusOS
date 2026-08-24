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
            className="bg-foreground/[.08] text-muted absolute top-0 right-0 hidden h-5 w-5 items-center justify-center rounded-full text-xs group-hover:flex"
          >
            ×
          </button>
          {shortcut.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shortcut.image_url}
              alt=""
              className="border-border h-12 w-12 rounded-full border object-cover shadow-[0_0_10px_-2px_var(--accent-glow)]"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] text-sm font-semibold text-white shadow-[0_0_10px_-2px_var(--accent-glow)]">
              {shortcut.label.slice(0, 1).toUpperCase()}
            </div>
          )}
          <span className="text-muted w-full truncate text-xs">
            {shortcut.label}
          </span>
        </a>
      ))}

      <button
        onClick={() => setAdding(true)}
        className="jarvis-tap text-muted flex flex-col items-center gap-1.5 rounded-lg p-2 text-center"
      >
        <div className="border-border flex h-12 w-12 items-center justify-center rounded-full border border-dashed">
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
