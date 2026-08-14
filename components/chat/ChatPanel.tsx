"use client";

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";

type Message = { id: string; role: "user" | "assistant"; content: string };
type Mode = "classic" | "unhinged";

const MODE_KEY = "bingus-chat-mode";

export default function ChatPanel({
  initialMessages,
  action,
  fill = false,
  bare = false,
}: {
  initialMessages: Message[];
  action: (formData: FormData) => Promise<void>;
  fill?: boolean;
  bare?: boolean;
}) {
  const [messages, addOptimisticMessage] = useOptimistic(
    initialMessages,
    (state, newMessage: Message) => [...state, newMessage]
  );
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("classic");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reading a client-only preference to sync into state; there's no
    // subscription mechanism for localStorage, so an effect + default of
    // "classic" (matching the server-rendered value) is the correct pattern.
    const saved = window.localStorage.getItem(MODE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "unhinged") setMode("unhinged");
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPending]);

  function toggleMode() {
    const next: Mode = mode === "classic" ? "unhinged" : "classic";
    setMode(next);
    window.localStorage.setItem(MODE_KEY, next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const text = (formData.get("message") as string)?.trim();
    if (!text) return;

    setInput("");
    setError(null);

    startTransition(async () => {
      addOptimisticMessage({ id: `temp-${Date.now()}`, role: "user", content: text });
      try {
        await action(formData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div
      className={`flex flex-col overflow-hidden ${
        bare
          ? ""
          : "rounded-xl border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950 dark:shadow-[0_0_24px_-8px_var(--accent-glow)]"
      } ${fill ? "min-h-0 flex-1" : ""}`}
    >
      <div className="flex items-center justify-between border-b border-black/[.08] px-4 py-2.5 dark:border-white/[.145]">
        <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-[var(--accent)] dark:shadow-[0_0_6px_1px_var(--accent-glow)]" />
          {mode === "classic" ? "BingusOS — classic" : "BingusOS — Bingus"}
        </span>
        <button
          type="button"
          onClick={toggleMode}
          className="jarvis-tap rounded-full border border-black/[.08] px-2.5 py-1 text-xs text-zinc-600 transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
        >
          {mode === "classic" ? "Go Bingus" : "Go classic"}
        </button>
      </div>
      <div
        className={`flex flex-col gap-3 overflow-y-auto p-4 ${
          fill ? "min-h-0 flex-1" : "max-h-96"
        }`}
      >
        {messages.length === 0 && (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-zinc-500 dark:text-zinc-500">
              Say something to get started.
            </p>
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
              message.role === "user"
                ? "self-end bg-foreground text-background"
                : "self-start bg-black/[.05] text-black dark:border dark:border-[var(--accent)]/30 dark:bg-white/[.08] dark:text-zinc-50 dark:shadow-[0_0_10px_-4px_var(--accent-glow)]"
            }`}
          >
            {message.content}
          </div>
        ))}
        {isPending && (
          <div className="flex items-center gap-1.5 self-start rounded-lg bg-black/[.05] px-3 py-2.5 dark:bg-white/[.08]">
            <span className="glow-dot h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-[var(--accent)]" />
            <span
              className="glow-dot h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-[var(--accent)]"
              style={{ animationDelay: "0.2s" }}
            />
            <span
              className="glow-dot h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-[var(--accent)]"
              style={{ animationDelay: "0.4s" }}
            />
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      {error && <p className="px-4 pb-2 text-sm text-red-600">{error}</p>}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 border-t border-black/[.08] p-3 dark:border-white/[.145]"
      >
        <input type="hidden" name="mode" value={mode} />
        <textarea
          name="message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask BingusOS anything... (Shift+Enter for a new line)"
          rows={2}
          className="max-h-32 flex-1 resize-none overflow-y-auto rounded-xl border border-black/[.08] bg-black/[.02] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-black/40 dark:border-white/[.10] dark:bg-white/[.04] dark:text-zinc-50 dark:focus:border-[var(--accent)]/70 dark:focus:bg-white/[.06] dark:focus:shadow-[0_0_0_3px_var(--accent-glow)]"
        />
        <button
          type="submit"
          disabled={isPending}
          aria-label="Send message"
          className="jarvis-tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-all disabled:opacity-40 dark:bg-gradient-to-br dark:from-[var(--accent)] dark:to-[var(--accent-2)] dark:text-white dark:shadow-[0_0_16px_-3px_var(--accent-glow)] dark:hover:shadow-[0_0_22px_-2px_var(--accent-glow)]"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
    </div>
  );
}
