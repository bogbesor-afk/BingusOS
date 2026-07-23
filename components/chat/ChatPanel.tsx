"use client";

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import Button from "@/components/ui/Button";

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
          ? "rounded-2xl border border-black/[.06] bg-white/60 backdrop-blur-sm dark:border-white/[.10] dark:bg-white/[.03] dark:shadow-[0_0_40px_-14px_var(--accent-glow)]"
          : "rounded-xl border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950 dark:shadow-[0_0_24px_-8px_var(--accent-glow)]"
      } ${fill ? "min-h-0 flex-1" : ""}`}
    >
      <div className="flex items-center justify-between border-b border-black/[.06] px-4 py-2.5 dark:border-white/[.08]">
        <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-[var(--accent)] dark:[text-shadow:0_0_10px_var(--accent-glow)]">
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-[var(--accent)] dark:shadow-[0_0_6px_1px_var(--accent-glow)]" />
          {mode === "classic" ? "BingusOS — classic" : "BingusOS — unhinged"}
        </span>
        <button
          type="button"
          onClick={toggleMode}
          className="jarvis-tap rounded-full border border-black/[.08] px-2.5 py-1 text-xs text-zinc-600 transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
        >
          {mode === "classic" ? "Go unhinged" : "Go classic"}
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
            className={`flex max-w-[80%] flex-col gap-1 ${
              message.role === "user" ? "self-end items-end" : "self-start items-start"
            }`}
          >
            <span
              className={`px-1 text-[10px] font-medium tracking-wide uppercase ${
                message.role === "user"
                  ? "text-zinc-400 dark:text-zinc-500"
                  : "text-zinc-400 dark:text-[var(--accent)]/80"
              }`}
            >
              {message.role === "user" ? "You" : "Bingus"}
            </span>
            <div
              className={`whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                message.role === "user"
                  ? "bg-foreground text-background"
                  : "bg-black/[.05] text-black dark:border dark:border-[var(--accent)]/30 dark:bg-white/[.08] dark:text-zinc-50 dark:shadow-[0_0_10px_-4px_var(--accent-glow)]"
              }`}
            >
              {message.content}
            </div>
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
        className={`flex items-stretch gap-2 border-t p-3 ${
          bare
            ? "border-black/[.06] dark:border-white/[.08]"
            : "border-black/[.08] dark:border-white/[.145]"
        }`}
      >
        <input type="hidden" name="mode" value={mode} />
        <textarea
          name="message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask BingusOS anything... (Shift+Enter for a new line)"
          rows={2}
          className={`max-h-32 flex-1 resize-none overflow-y-auto rounded-md border px-3 py-2 text-sm outline-none focus:border-black/40 dark:text-zinc-50 dark:focus:border-[var(--accent)] dark:focus:shadow-[0_0_0_3px_var(--accent-glow)] ${
            bare
              ? "border-black/[.08] dark:border-white/[.10] dark:bg-black/30"
              : "border-black/[.08] dark:border-white/[.145] dark:bg-black"
          }`}
        />
        <Button type="submit" disabled={isPending} fullHeight className="shrink-0 px-5">
          Send
        </Button>
      </form>
    </div>
  );
}
