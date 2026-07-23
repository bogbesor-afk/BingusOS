type Task = { id: string; title: string; status: string; due_date: string };

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyCalendar({
  weekDates,
  tasksByDate,
}: {
  weekDates: string[];
  tasksByDate: Record<string, Task[]>;
}) {
  const todayISO = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
      {weekDates.map((date, i) => {
        const isToday = date === todayISO;
        const dayTasks = tasksByDate[date] ?? [];
        return (
          <div
            key={date}
            className={`flex min-h-[120px] flex-col gap-1.5 rounded-lg border p-2 ${
              isToday
                ? "border-[var(--accent)]/60 bg-black/[.02] dark:bg-white/[.04] dark:shadow-[0_0_14px_-6px_var(--accent-glow)]"
                : "border-black/[.08] dark:border-white/[.145]"
            }`}
          >
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {DAY_LABELS[i]} {date.slice(5)}
            </span>
            {dayTasks.map((task) => (
              <span
                key={task.id}
                className={`truncate rounded px-1.5 py-1 text-xs ${
                  task.status === "done"
                    ? "text-zinc-400 line-through dark:text-zinc-600"
                    : "bg-black/[.05] text-black dark:bg-white/[.08] dark:text-zinc-50"
                }`}
              >
                {task.title}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
