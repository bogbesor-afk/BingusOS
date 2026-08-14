"use client";

import { useState } from "react";
import DayDetailModal from "@/components/school/DayDetailModal";
import { localISODate } from "@/lib/dates";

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
  const todayISO = localISODate(new Date());
  const expandedIndex = expandedDate ? weekDates.indexOf(expandedDate) : -1;

  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
        {weekDates.map((date, i) => {
          const isToday = date === todayISO;
          const allDayTasks = tasksByDate[date] ?? [];
          const openTasks = allDayTasks.filter((task) => task.status !== "done");
          return (
            <button
              key={date}
              onClick={() => allDayTasks.length > 0 && setExpandedDate(date)}
              className={`jarvis-tap flex min-h-[120px] min-w-0 flex-col gap-1.5 rounded-lg border p-2 text-left ${
                isToday
                  ? "border-[var(--accent)]/60 bg-black/[.02] dark:bg-white/[.04] dark:shadow-[0_0_14px_-6px_var(--accent-glow)]"
                  : "border-black/[.08] dark:border-white/[.145]"
              }`}
            >
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-300">
                {DAY_LABELS[i]} {date.slice(5)}
              </span>
              {openTasks.slice(0, 4).map((task) => (
                <span
                  key={task.id}
                  className="block w-full min-w-0 truncate rounded bg-black/[.05] px-1.5 py-1 text-xs text-black dark:bg-white/[.08] dark:text-zinc-50"
                >
                  {task.title}
                </span>
              ))}
              {openTasks.length > 4 && (
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  +{openTasks.length - 4} more
                </span>
              )}
            </button>
          );
        })}
      </div>

      <DayDetailModal
        open={expandedDate !== null}
        onClose={() => setExpandedDate(null)}
        heading={
          expandedIndex >= 0 ? `${DAY_LABELS[expandedIndex]} ${expandedDate!.slice(5)}` : ""
        }
        tasks={expandedDate ? (tasksByDate[expandedDate] ?? []) : []}
      />
    </>
  );
}
