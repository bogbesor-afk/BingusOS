"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const QUOTES = [
  "Pain is just weakness leaving your body.",
  "Sleep is for people who don't have a to-do list.",
  "Somewhere, someone is out-hustling you. Rude of them, honestly.",
  "Discipline is just motivation that showed up anyway.",
  "Your future self is watching you procrastinate right now. Awkward.",
  "Legends aren't born. They're built one annoying task at a time.",
  "The comfort zone called. It wants you back. Ignore it.",
  "Champions train when nobody's watching, and definitely when the WiFi is down.",
  "Excuses don't finish projects. You do. Probably. Eventually.",
  "Every task you avoid gets stronger. Feed it your attention instead.",
];

const CATEGORIES = [
  { key: "school", label: "BingusSchool", desc: "Classes, deadlines, campus life" },
  { key: "life", label: "BingusLife", desc: "Everything outside the grind" },
  { key: "work", label: "BingusWork", desc: "The paycheck stuff" },
] as const;

export default function HomeHub() {
  const [quote, setQuote] = useState(QUOTES[0]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  }, []);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-10 p-8 text-center">
      <div>
        <h1 className="led-underline text-6xl font-semibold tracking-tighter text-black dark:text-[var(--accent)] dark:[text-shadow:0_0_18px_var(--accent-glow),0_0_2px_var(--accent-glow)]">
          BingusOS
        </h1>
        <p className="mt-3 text-sm text-zinc-500 italic dark:text-zinc-400">
          &ldquo;{quote}&rdquo;
        </p>
      </div>

      <div className="flex w-full max-w-2xl flex-col gap-4">
        {CATEGORIES.map((category) => (
          <Link
            key={category.key}
            href={`/${category.key}`}
            className="tile-glow jarvis-tap group flex items-center justify-between rounded-full border border-black/[.08] bg-white px-8 py-5 text-left transition-all dark:border-white/[.145] dark:bg-zinc-950"
          >
            <div>
              <span className="text-lg font-semibold text-black dark:text-zinc-50">
                {category.label}
              </span>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {category.desc}
              </p>
            </div>
            <span className="text-zinc-400 transition-transform group-hover:translate-x-1 dark:text-[var(--accent)]">
              →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
