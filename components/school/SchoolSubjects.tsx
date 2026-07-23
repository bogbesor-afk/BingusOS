"use client";

import { useState, useTransition } from "react";
import { updateSubject } from "@/lib/subjects-actions";

type Subject = { slot: number; name: string; focus_note: string | null };

function SubjectBox({ subject }: { subject: Subject }) {
  const [name, setName] = useState(subject.name);
  const [focusNote, setFocusNote] = useState(subject.focus_note ?? "");
  const [, startTransition] = useTransition();

  function save() {
    const formData = new FormData();
    formData.set("name", name);
    formData.set("focus_note", focusNote);
    startTransition(() => {
      updateSubject(subject.slot, formData);
    });
  }

  return (
    <div className="tile-glow flex flex-col gap-2 rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={save}
        placeholder={`Subject ${subject.slot}`}
        className="rounded-md bg-transparent text-sm font-medium text-black outline-none placeholder:text-zinc-400 dark:text-zinc-50 dark:placeholder:text-zinc-500"
      />
      <textarea
        value={focusNote}
        onChange={(e) => setFocusNote(e.target.value)}
        onBlur={save}
        placeholder="What to focus on right now..."
        rows={2}
        className="resize-none rounded-md border border-black/[.08] bg-transparent px-2 py-1.5 text-xs text-zinc-600 outline-none focus:border-black/40 dark:border-white/[.145] dark:text-zinc-400 dark:focus:border-[var(--accent)]"
      />
    </div>
  );
}

export default function SchoolSubjects({ subjects }: { subjects: Subject[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {subjects.map((subject) => (
        <SubjectBox key={subject.slot} subject={subject} />
      ))}
    </div>
  );
}
