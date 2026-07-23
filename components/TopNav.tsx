"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    href: "/dashboard",
    label: "Home",
    icon: (
      <path d="M3 11.5 12 4l9 7.5M5.5 10v9a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1v-9" />
    ),
  },
  {
    href: "/school",
    label: "School",
    icon: (
      <path d="M12 3 2 8l10 5 8-4v6M6 10.5V16c0 1.1 2.7 3 6 3s6-1.9 6-3v-5.5" />
    ),
  },
  {
    href: "/life",
    label: "Life",
    icon: <path d="M12 21s-7-4.5-9.5-9C.5 8 2 4 6 4c2 0 4 1.2 6 4 2-2.8 4-4 6-4 4 0 5.5 4 3.5 8-2.5 4.5-9.5 9-9.5 9Z" />,
  },
  {
    href: "/work",
    label: "Work",
    icon: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </>
    ),
  },
];

export default function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1">
      {items.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            className={`jarvis-tap flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
              active
                ? "border-[var(--accent)]/60 text-black dark:border-[var(--accent)]/60 dark:text-zinc-50 dark:shadow-[0_0_14px_-4px_var(--accent-glow)]"
                : "border-transparent text-zinc-600 hover:border-black/[.08] dark:text-zinc-400 dark:hover:border-white/[.145]"
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {item.icon}
            </svg>
            <span className="hidden sm:inline">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
