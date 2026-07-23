import JotBar from "@/components/jot/JotBar";

export default function BingusJotPage() {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Tell BingusOS anything school-related — it&apos;ll figure out if
        it&apos;s a note or a task. This stays in School only.
      </p>
      <JotBar category="school" />
    </div>
  );
}
