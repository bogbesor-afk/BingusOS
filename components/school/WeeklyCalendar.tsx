"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";

type Task = { id: string; title: string; status: string; due_date: string };

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyCalendar({
  weekDates,
  tasksByDate,
}: {
  weekDates: string[];
  tasksByDate: Record<string, Task[]>;
}) {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const todayISO = new Date().toISOString().slice(0, 10);
  const expandedIndex = expandedDate ? weekDates.indexOf(expandedDate) : -1;

  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
        {weekDates.map((date, i) => {
          const isToday = date === todayISO;
          const dayTasks = tasksByDate[date] ?? [];
          return (
            <button
              key={date}
              onClick={() => dayTasks.length > 0 && setExpandedDate(date)}
              className={`jarvis-tap flex min-h-[120px] flex-col gap-1.5 rounded-lg border p-2 text-left ${
                isToday
                  ? "border-[var(--accent)]/60 bg-black/[.02] dark:bg-white/[.04] dark:shadow-[0_0_14px_-6px_var(--accent-glow)]"
                  : "border-black/[.08] dark:border-white/[.145]"
              }`}
            >
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {DAY_LABELS[i]} {date.slice(5)}
              </span>
              {dayTasks.slice(0, 4).map((task) => (
                <span
                  key={task.id}
                  className="truncate rounded bg-black/[.05] px-1.5 py-1 text-xs text-black dark:bg-white/[.08] dark:text-zinc-50"
                >
                  {task.title}
                </span>
              ))}
              {dayTasks.length > 4 && (
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  +{dayTasks.length - 4} more
                </span>
              )}
            </button>
          );
        })}
      </div>

      <Modal open={expandedDate !== null} onClose={() => setExpandedDate(null)}>
        {expandedIndex >= 0 && (
          <div className="max-h-[70vh] overflow-y-auto">
            <h2 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
              {DAY_LABELS[expandedIndex]} {expandedDate!.slice(5)}
            </h2>
            <div className="flex flex-col gap-2">
              {(tasksByDate[expandedDate!] ?? []).map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg bg-black/[.04] px-3 py-2 text-sm text-black dark:bg-white/[.06] dark:text-zinc-50"
                >
                  {task.title}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
