import Tabs from "@/components/ui/Tabs";

export default function LifeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-6 pt-6">
        <h1 className="led-underline text-lg font-semibold text-black dark:text-zinc-50">
          Life
        </h1>
      </div>
      <div className="mt-4">
        <Tabs
          tabs={[
            { href: "/life/bingus-things", label: "BingusThings" },
            { href: "/life/bingus-calendar", label: "BingusCalendar" },
            { href: "/life/bingus-ai", label: "BingusAI" },
          ]}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-6">{children}</div>
    </div>
  );
}
