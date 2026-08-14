import Tabs from "@/components/ui/Tabs";

export default function WorkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-6 pt-6">
        <h1 className="led-underline text-lg font-semibold text-black dark:text-zinc-50">
          Work
        </h1>
      </div>
      <div className="mt-4">
        <Tabs
          tabs={[
            { href: "/work/bingus-inventory", label: "BingusInventory" },
            { href: "/work/bingus-profit", label: "BingusProfit" },
            { href: "/work/bingus-ai", label: "BingusAI" },
          ]}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-6">{children}</div>
    </div>
  );
}
