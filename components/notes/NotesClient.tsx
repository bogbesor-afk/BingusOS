"use client";

import { useState, useTransition } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import NoteFormModal from "@/components/notes/NoteFormModal";
import { createNote, updateNote, deleteNote } from "@/app/(workspace)/notes/actions";

type Project = { id: string; name: string };

type Note = {
  id: string;
  title: string | null;
  content: string | null;
  project_id: string | null;
  created_at: string;
  projects: { name: string }[] | null;
};

export default function NotesClient({
  notes,
  projects,
}: {
  notes: Note[];
  projects: Project[];
}) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string) {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    startTransition(() => {
      deleteNote(id);
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
          Notes
        </h1>
        <Button onClick={() => setCreating(true)}>New note</Button>
      </div>

      {notes.length === 0 ? (
        <Card className="text-center text-zinc-600 dark:text-zinc-400">
          No notes yet. Create your first one to get started.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <Card key={note.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-medium text-black dark:text-zinc-50">
                  {note.title || "Untitled note"}
                </h2>
                {note.projects?.[0] && (
                  <span className="shrink-0 rounded-full bg-black/[.06] px-2 py-0.5 text-xs text-zinc-600 dark:bg-white/[.08] dark:text-zinc-400">
                    {note.projects[0].name}
                  </span>
                )}
              </div>
              {note.content && (
                <p className="line-clamp-4 whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-400">
                  {note.content}
                </p>
              )}
              <div className="mt-2 flex gap-2">
                <Button
                  variant="outline"
                  className="h-8 px-3 text-xs"
                  onClick={() => setEditing(note)}
                >
                  Edit
                </Button>
                <Button
                  variant="outline"
                  className="h-8 px-3 text-xs"
                  disabled={isPending}
                  onClick={() => handleDelete(note.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <NoteFormModal
        open={creating}
        onClose={() => setCreating(false)}
        projects={projects}
        action={createNote}
      />

      {editing && (
        <NoteFormModal
          open={!!editing}
          onClose={() => setEditing(null)}
          note={editing}
          projects={projects}
          action={updateNote.bind(null, editing.id)}
        />
      )}
    </div>
  );
}
