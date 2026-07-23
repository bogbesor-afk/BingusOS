import Link from "next/link";
import Tabs from "@/components/ui/Tabs";

export default function InboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="px-6 pt-6">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 hover:underline dark:text-zinc-500"
        >
          ← Workspace
        </Link>
        <h1 className="mt-1 text-lg font-semibold text-black dark:text-zinc-50">
          Inbox
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Notes and tasks that aren&apos;t attached to any project.
        </p>
      </div>
      <div className="mt-4">
        <Tabs
          tabs={[
            { href: "/inbox", label: "Overview" },
            { href: "/inbox/notes", label: "Notes" },
            { href: "/inbox/tasks", label: "Tasks" },
          ]}
        />
      </div>
      <div className="flex flex-1 flex-col p-6">{children}</div>
    </div>
  );
}
