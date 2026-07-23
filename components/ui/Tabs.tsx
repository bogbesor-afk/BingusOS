"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Tabs({
  tabs,
}: {
  tabs: { href: string; label: string }[];
}) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 border-b border-black/[.08] px-6 dark:border-white/[.145]">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`relative px-3 py-3 text-sm transition-colors ${
              active
                ? "font-medium text-black dark:text-zinc-50"
                : "text-zinc-500 hover:text-black dark:text-zinc-500 dark:hover:text-zinc-300"
            }`}
          >
            {tab.label}
            {active && (
              <span className="absolute inset-x-3 -bottom-px h-0.5 bg-black dark:bg-[var(--accent)] dark:shadow-[0_0_8px_var(--accent-glow)]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
