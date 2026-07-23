import JotBar from "@/components/jot/JotBar";

export default function WorkPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
          Work
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Tell BingusOS anything — it stays in Work only. More Work-specific
          tools coming once you spec them out.
        </p>
      </div>
      <JotBar category="work" />
    </div>
  );
}
