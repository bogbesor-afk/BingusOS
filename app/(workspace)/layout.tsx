import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Navbar />
        <main className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
          {children}
        </main>
      </div>
    </div>
  );
}
