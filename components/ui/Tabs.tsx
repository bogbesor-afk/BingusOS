"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Tabs({
  tabs,
}: {
  tabs: { href: string; label: string }[];
}) {
  const pathname = usePathname();

  // If more than one tab's href matches the current path (e.g. a parent tab
  // whose href is a prefix of a sibling's), only the longest (most specific)
  // match should light up.
  const matching = tabs.filter(
    (tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`)
  );
  const bestMatch = matching.sort((a, b) => b.href.length - a.href.length)[0];

  return (
    <nav className="flex border-b border-black/[.08] px-6 dark:border-white/[.145]">
      {tabs.map((tab) => {
        const active = tab.href === bestMatch?.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`relative flex-1 px-3 py-3 text-center text-sm transition-colors ${
              active
                ? "font-semibold text-black dark:text-zinc-50"
                : "font-normal text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-300"
            }`}
          >
            {tab.label}
            {active && (
              <span className="absolute inset-x-3 -bottom-px h-[2px] bg-black dark:bg-[var(--accent)]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
