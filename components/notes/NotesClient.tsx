"use client";

import { useState, useTransition } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import NoteFormModal from "@/components/notes/NoteFormModal";
import { createNote, updateNote, deleteNote } from "@/lib/notes-actions";

type Note = {
  id: string;
  title: string | null;
  content: string | null;
};

export default function NotesClient({
  notes,
  projectId,
}: {
  notes: Note[];
  projectId: string | null;
}) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string) {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    startTransition(() => {
      deleteNote(id, projectId);
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-500">
          Notes
        </h2>
        <Button onClick={() => setCreating(true)}>New note</Button>
      </div>

      {notes.length === 0 ? (
        <Card className="p-6 text-center text-zinc-600 dark:text-zinc-400">
          No notes yet. Create your first one to get started.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <Card key={note.id} className="flex flex-col gap-2 p-6">
              <h3 className="font-medium text-black dark:text-zinc-50">
                {note.title || "Untitled note"}
              </h3>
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
        action={createNote.bind(null, projectId)}
      />

      {editing && (
        <NoteFormModal
          open={!!editing}
          onClose={() => setEditing(null)}
          note={editing}
          action={updateNote.bind(null, editing.id, projectId)}
        />
      )}
    </div>
  );
}
