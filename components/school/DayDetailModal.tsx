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
        <h2 className="led-underline mb-4 text-lg font-semibold text-black dark:text-zinc-50">
          {heading}
        </h2>
        {tasks.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Nothing for this day.
          </p>
        ) : (
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-zinc-400 dark:marker:text-[var(--accent)]">
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`text-sm ${
                  task.status === "done"
                    ? "text-zinc-400 line-through dark:text-zinc-600"
                    : "text-black dark:text-zinc-50"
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
