"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import ChatPanel from "@/components/chat/ChatPanel";

type Message = { id: string; role: "user" | "assistant"; content: string };

export default function ChatDrawer({
  initialMessages,
  action,
}: {
  initialMessages: Message[];
  action: (formData: FormData) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // BingusAI (inside School) is the full chat experience there instead.
  if (pathname.startsWith("/school")) return null;

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle assistant"
        className="fixed right-6 bottom-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-foreground text-background shadow-lg transition-transform hover:scale-105 dark:shadow-[0_0_24px_-4px_var(--accent-glow)]"
      >
        <span className="glow-dot absolute inset-0 rounded-full" />
        {open ? (
          <span className="text-xl leading-none">×</span>
        ) : (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2 2M15.5 15.5l2 2M17.5 6.5l-2 2M8.5 15.5l-2 2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed right-6 bottom-24 z-40 w-[calc(100vw-3rem)] max-w-sm">
          <ChatPanel initialMessages={initialMessages} action={action} />
        </div>
      )}
    </>
  );
}
