import TopBar from "@/components/TopBar";
import CursorGlow from "@/components/CursorGlow";
import { getUserSettings } from "@/lib/settings-actions";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getUserSettings();

  return (
    <div
      data-accent={settings.accent_color}
      className="flex h-full min-h-0 flex-1 flex-col"
    >
      <TopBar />
      <CursorGlow />
      <main className="app-surface flex min-h-0 flex-1 flex-col overflow-y-auto bg-zinc-50">
        {children}
      </main>
    </div>
  );
}
