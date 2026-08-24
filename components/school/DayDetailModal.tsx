"use client";

import Modal from "@/components/ui/Modal";

type Task = { id: string; title: string; status: string };

export default function DayDetailModal({
  open,
  onClose,
  heading,
  tasks,
}: {
  open: boolean;
  onClose: () => void;
  heading: string;
  tasks: Task[];
}) {
  return (
    <Modal open={open} onClose={onClose}>
      <div className="max-h-[70vh] overflow-y-auto">
        <h2 className="led-underline text-foreground mb-4 text-lg font-semibold">
          {heading}
        </h2>
        {tasks.length === 0 ? (
          <p className="text-muted text-sm">
            Nothing for this day.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`bg-surface border-border rounded-full border px-3 py-1.5 text-sm ${
                  task.status === "done"
                    ? "text-muted line-through"
                    : "text-foreground"
                }`}
              >
                {task.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
