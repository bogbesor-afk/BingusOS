import JotBar from "@/components/jot/JotBar";

export default function BingusJotPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <div className="w-full max-w-xl">
        <h1 className="mb-2 text-center text-2xl font-bold tracking-tight text-black dark:text-[var(--accent)] dark:[text-shadow:0_0_20px_var(--accent-glow)]">
          BingusJot
        </h1>
        <p className="mb-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Tell BingusOS anything school-related — it&apos;ll figure out if
          it&apos;s a note or a task. This stays in School only.
        </p>
        <JotBar category="school" size="lg" />
      </div>
    </div>
  );
}
