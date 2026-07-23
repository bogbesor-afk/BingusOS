"use client";

import { useState } from "react";

// Benjamin will provide the actual prompts to fill this list in.
type Prompt = { title: string; text: string };
const PROMPTS: Prompt[] = [];

function PromptCard({ prompt }: { prompt: Prompt }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(prompt.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="tile-glow flex flex-col gap-2 rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-black dark:text-zinc-50">
          {prompt.title}
        </span>
        <button
          onClick={handleCopy}
          className="jarvis-tap rounded-full border border-black/[.08] px-2.5 py-1 text-xs text-zinc-600 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-400 dark:hover:bg-[#1a1a1a]"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="text-xs whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
        {prompt.text}
      </p>
    </div>
  );
}

export default function PromptLibrary() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-6">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        BingusPrompts are ready-made prompts you can copy and paste into the
        chat bar to get answers shaped exactly how you want them, instead of
        typing the same instructions every time.
      </p>

      {PROMPTS.length === 0 ? (
        <div className="rounded-xl border border-dashed border-black/[.15] p-6 text-center text-sm text-zinc-500 dark:border-white/[.2] dark:text-zinc-400">
          No prompts yet — send them over and I&apos;ll add them here.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PROMPTS.map((prompt) => (
            <PromptCard key={prompt.title} prompt={prompt} />
          ))}
        </div>
      )}
    </div>
  );
}
