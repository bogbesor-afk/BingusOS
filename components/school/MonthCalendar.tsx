"use client";

import { useState } from "react";
import Link from "next/link";
import DayDetailModal from "@/components/school/DayDetailModal";

type Task = { id: string; title: string; status: string };

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function MonthCalendar({
  year,
  month,
  daysInMonth,
  leadingBlanks,
  tasksByDate,
  label,
  offset,
  basePath,
}: {
  year: number;
  month: number;
  daysInMonth: number;
  leadingBlanks: number;
  tasksByDate: Record<string, Task[]>;
  label: string;
  offset: number;
  basePath: string;
}) {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const todayISO = new Date().toISOString().slice(0, 10);

  const cells: (string | null)[] = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => `${year}-${String(month + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`
    ),
  ];

  const expandedTasks = expandedDate ? (tasksByDate[expandedDate] ?? []) : [];
  const expandedHeading = expandedDate
    ? new Date(`${expandedDate}T00:00:00`).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Link
            href={`${basePath}?view=month&month=${offset - 1}`}
            className="jarvis-tap rounded-full border border-black/[.08] px-2 py-1 text-xs text-zinc-500 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-[#1a1a1a]"
          >
            ←
          </Link>
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-300">{label}</h2>
          <Link
            href={`${basePath}?view=month&month=${offset + 1}`}
            className="jarvis-tap rounded-full border border-black/[.08] px-2 py-1 text-xs text-zinc-500 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-[#1a1a1a]"
          >
            →
          </Link>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {DAY_LABELS.map((label) => (
            <div
              key={label}
              className="pb-1 text-center text-[11px] font-medium text-zinc-500 dark:text-zinc-300"
            >
              {label}
            </div>
          ))}
          {cells.map((date, i) => {
            if (!date) return <div key={`blank-${i}`} />;
            const dayTasks = tasksByDate[date] ?? [];
            const isToday = date === todayISO;
            const dayNum = Number(date.slice(-2));
            return (
              <button
                key={date}
                type="button"
                onClick={() => dayTasks.length > 0 && setExpandedDate(date)}
                className={`jarvis-tap flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border text-xs ${
                  isToday
                    ? "border-[var(--accent)]/60 bg-black/[.02] dark:bg-white/[.04] dark:shadow-[0_0_10px_-6px_var(--accent-glow)]"
                    : "border-black/[.08] dark:border-white/[.145]"
                }`}
              >
                <span className="text-black dark:text-zinc-50">{dayNum}</span>
                {dayTasks.length > 0 && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] dark:shadow-[0_0_6px_1px_var(--accent-glow)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <DayDetailModal
        open={expandedDate !== null}
        onClose={() => setExpandedDate(null)}
        heading={expandedHeading}
        tasks={expandedTasks}
      />
    </>
  );
}
