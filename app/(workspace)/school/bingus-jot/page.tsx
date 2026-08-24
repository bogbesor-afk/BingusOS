import JotBar from "@/components/jot/JotBar";
import ImportPlanButton from "@/components/school/ImportPlanButton";

export default function BingusJotPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <div className="mx-auto w-full max-w-2xl text-center">
        <h1 className="led-underline text-foreground mb-3 text-4xl font-bold tracking-tight">
          BingusJot
        </h1>
        <p className="text-muted mx-auto mb-6 max-w-md text-sm">
          Tell BingusSchool anything school-related — it&apos;ll figure out if
          it&apos;s a note or a task. This stays in School only.
        </p>
        <JotBar category="school" size="lg" />
        <div className="mt-4">
          <ImportPlanButton />
        </div>
      </div>
    </div>
  );
}
