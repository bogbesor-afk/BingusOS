import TopBar from "@/components/TopBar";
import CursorGlow from "@/components/CursorGlow";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <TopBar />
      <CursorGlow />
      <main className="app-surface flex min-h-0 flex-1 flex-col overflow-y-auto bg-zinc-50">
        {children}
      </main>
    </div>
  );
}
