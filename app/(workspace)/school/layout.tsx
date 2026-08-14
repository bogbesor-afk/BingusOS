import Tabs from "@/components/ui/Tabs";

export default function SchoolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-6 pt-6">
        <h1 className="led-underline text-lg font-semibold text-black dark:text-zinc-50">
          School
        </h1>
      </div>
      <div className="mt-4">
        <Tabs
          tabs={[
            { href: "/school/bingus-jot", label: "BingusJot" },
            { href: "/school/college-bingus", label: "CollegeBingus" },
          ]}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-6">{children}</div>
    </div>
  );
}
