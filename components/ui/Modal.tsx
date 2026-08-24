"use client";

import { ReactNode } from "react";

export default function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="materialize border-border bg-surface relative w-full max-w-md rounded-xl border p-6 shadow-[0_0_40px_-8px_var(--accent-glow)]">
        {children}
      </div>
    </div>
  );
}
