"use client";

import { useState } from "react";

type Prompt = { title: string; description: string; text: string };

const PROMPTS: Prompt[] = [
  {
    title: "The concept map",
    description: "professors test connections, not definitions.",
    text: `Take this topic: [topic].
Break it down into:
- The 3 core concepts everything else builds on
- How each connects to the others
- The most common test questions about each
- What a trick-question version looks like`,
  },
  {
    title: "The procrastination killer",
    description: "for when you're staring at your laptop at 11pm.",
    text: `I have [time] and need to study for [exam/assignment].
I'm overwhelmed and don't know where to start.

Tell me:
- The single highest-leverage thing to do first (10 min)
- The 3 things to do next (1 hour)
- What I can safely skip`,
  },
  {
    title: "Problem walkthrough",
    description:
      "I'm going to paste a problem set question. Walk me through it so I actually learn it, then make me drill it.",
    text: `The problem: [paste]
Where I'm at: [what I've tried, or "no idea where to start"]

Do this:
1. Solve it showing every step. Don't skip the algebra or the reasoning between steps, the skipped steps are where I get lost. At each step say why you're doing it, not just what.
2. Flag the one step most students trip on and why.
3. Then generate 3 new problems of the same type, ordered easy to hard, so I can practice the pattern. Give me the problems only, not the answers yet.
4. After I try them, check my work and tell me where I went wrong.

Don't just hand me the answer. The point is that I can do the next one without you.`,
  },
  {
    title: "Humanizer",
    description:
      "Write like a human who thinks clearly and edits ruthlessly. These rules override everything else, in every output.",
    text: `Banned words, never use: crucial, delve, enhance, foster, garner, highlight (as a verb), interplay, intricate, key (as filler), landscape (metaphor), meticulous, pivotal, showcase, tapestry, testament, underscore (as a verb), valuable, vibrant, groundbreaking, renowned, diverse array, rich heritage, commitment to.

Structural rules: default to "is" instead of "serves as / stands as / marks a / represents a." Never end a sentence with a dangling "-ing" phrase that editorializes. Don't use the rule of three just to sound thorough. Don't use "not just X but Y" unless the contrast is the point. No "In summary / In conclusion / Overall." No "I hope this helps / Let me know if." Don't attribute claims to vague "experts" without naming them. Don't inflate significance. Don't swap the word for a thing just for variety. No promotional tone. Headings in sentence case. Bold only for labels, not decoration.

Voice: direct, specific, short declarative sentences. State things without editorializing their importance. No em dashes.`,
  },
];

function PromptCard({ prompt }: { prompt: Prompt }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(prompt.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <details className="group tile-glow rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
      <summary className="cursor-pointer list-none text-sm font-medium text-black dark:text-zinc-50">
        <span className="mr-1.5 inline-block text-xs text-zinc-400 transition-transform group-open:rotate-90 dark:text-zinc-500">
          ▶
        </span>
        {prompt.title}
      </summary>
      <p className="mt-1 pl-4 text-xs text-zinc-500 dark:text-zinc-400">
        {prompt.description}
      </p>
      <div className="mt-3 flex flex-col gap-2 rounded-lg bg-black/[.03] p-3 dark:bg-white/[.05]">
        <pre className="overflow-x-auto font-mono text-xs whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
          {prompt.text}
        </pre>
        <button
          onClick={handleCopy}
          className="jarvis-tap self-start rounded-full border border-black/[.08] px-2.5 py-1 text-xs text-zinc-600 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-400 dark:hover:bg-[#1a1a1a]"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </details>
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

      <div className="flex flex-col gap-3">
        {PROMPTS.map((prompt) => (
          <PromptCard key={prompt.title} prompt={prompt} />
        ))}
      </div>
    </div>
  );
}
