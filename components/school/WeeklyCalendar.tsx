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
                  ? "bg-foreground/[.03] border-[var(--accent)]/60 shadow-[0_0_14px_-6px_var(--accent-glow)]"
                  : "border-border"
              }`}
            >
              <span className="text-muted text-xs font-medium">
                {DAY_LABELS[i]} {date.slice(5)}
              </span>
              {openTasks.slice(0, 4).map((task) => (
                <span
                  key={task.id}
                  className="bg-surface border-border text-foreground block w-full min-w-0 truncate rounded-full border px-2 py-1 text-xs"
                >
                  {task.title}
                </span>
              ))}
              {openTasks.length > 4 && (
                <span className="text-muted text-xs">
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
