import JotBar from "@/components/jot/JotBar";

export default function BingusJotPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-24">
      <div className="mx-auto w-full max-w-2xl text-center">
        <h1 className="mb-3 text-5xl font-bold tracking-tight text-black dark:text-[var(--accent)] dark:[text-shadow:0_0_24px_var(--accent-glow)]">
          BingusJot
        </h1>
        <p className="mx-auto mb-6 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
          Tell BingusOS anything school-related — it&apos;ll figure out if
          it&apos;s a note or a task. This stays in School only.
        </p>
        <JotBar category="school" size="lg" />
      </div>
    </div>
  );
}
