import JotBar from "@/components/jot/JotBar";

export default function BingusJotPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <div className="w-full max-w-xl">
        <p className="mb-3 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Tell BingusOS anything school-related — it&apos;ll figure out if
          it&apos;s a note or a task. This stays in School only.
        </p>
        <JotBar category="school" size="lg" />
      </div>
    </div>
  );
}
