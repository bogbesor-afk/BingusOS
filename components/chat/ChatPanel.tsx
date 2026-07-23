"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

type Message = { id: string; role: "user" | "assistant"; content: string };

export default function ChatPanel({
  initialMessages,
  action,
  fill = false,
}: {
  initialMessages: Message[];
  action: (formData: FormData) => Promise<void>;
  fill?: boolean;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPending]);

  function handleSubmit(formData: FormData) {
    const text = (formData.get("message") as string)?.trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      { id: `temp-${Date.now()}`, role: "user", content: text },
    ]);
    setInput("");
    setError(null);

    startTransition(async () => {
      try {
        await action(formData);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <Card
      className={`flex flex-col overflow-hidden dark:shadow-[0_0_24px_-8px_var(--accent-glow)] ${
        fill ? "flex-1" : ""
      }`}
    >
      <div
        className={`flex flex-col gap-3 overflow-y-auto p-4 ${
          fill ? "flex-1" : "max-h-96"
        }`}
      >
        {messages.length === 0 && (
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            Say something to get started.
          </p>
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
        action={handleSubmit}
        className="flex gap-2 border-t border-black/[.08] p-3 dark:border-white/[.145]"
      >
        <input
          name="message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask BingusOS anything..."
          className="flex-1 rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus:border-[var(--accent)] dark:focus:shadow-[0_0_0_3px_var(--accent-glow)]"
        />
        <Button type="submit" disabled={isPending}>
          Send
        </Button>
      </form>
    </Card>
  );
}
