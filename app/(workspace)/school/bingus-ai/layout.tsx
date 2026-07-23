import Tabs from "@/components/ui/Tabs";

export default function BingusAILayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <Tabs
        tabs={[
          { href: "/school/bingus-ai", label: "Chat" },
          { href: "/school/bingus-ai/prompts", label: "BingusPrompts" },
        ]}
      />
      <div className="flex flex-1 flex-col pt-4">{children}</div>
    </div>
  );
}
