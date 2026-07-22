"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/chat", label: "Chat" },
  { href: "/projects", label: "Projects" },
  { href: "/notes", label: "Notes" },
  { href: "/tasks", label: "Tasks" },
  { href: "/search", label: "Search" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 flex-col border-r border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950 sm:flex">
      <div className="mb-6 px-3 text-lg font-semibold text-black dark:text-[var(--accent)] dark:[text-shadow:0_0_12px_var(--accent-glow)]">
        BingusOS
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md border-l-2 px-3 py-2 text-sm transition-colors ${
                active
                  ? "border-[var(--accent)] bg-black/[.06] font-medium text-black dark:bg-white/[.08] dark:text-zinc-50 dark:shadow-[inset_0_0_12px_-4px_var(--accent-glow)]"
                  : "border-transparent text-zinc-600 hover:bg-black/[.04] dark:text-zinc-400 dark:hover:bg-[#1a1a1a]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
