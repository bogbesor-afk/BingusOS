"use client";

import { useState, useTransition } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import {
  updateAccentColor,
  updateInstructions,
  type AccentColor,
  type UserSettings,
} from "@/lib/settings-actions";

const ACCENT_OPTIONS: { key: AccentColor; label: string; swatch: string }[] = [
  { key: "pink", label: "Pink / Purple", swatch: "linear-gradient(135deg, #ff4fa3, #b453f0)" },
  { key: "green", label: "Green", swatch: "linear-gradient(135deg, #39ff8f, #10b981)" },
  { key: "blue", label: "Blue", swatch: "linear-gradient(135deg, #38bdf8, #6366f1)" },
  { key: "orange", label: "Orange / Red", swatch: "linear-gradient(135deg, #fb923c, #ef4444)" },
];

export default function SettingsForm({ settings }: { settings: UserSettings }) {
  const [accent, setAccent] = useState(settings.accent_color);
  const [isPending, startTransition] = useTransition();
  const [savedInstructions, setSavedInstructions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleAccentClick(color: AccentColor) {
    setAccent(color);
    startTransition(async () => {
      try {
        await updateAccentColor(color);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  function handleInstructionsSubmit(formData: FormData) {
    setError(null);
    setSavedInstructions(false);
    startTransition(async () => {
      try {
        await updateInstructions(formData);
        setSavedInstructions(true);
        setTimeout(() => setSavedInstructions(false), 2000);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-base font-semibold text-black dark:text-zinc-50">
            Appearance
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Pick the accent color used for glows, buttons, and highlights
            throughout the app (dark mode).
          </p>
        </div>
        <div className="flex gap-3">
          {ACCENT_OPTIONS.map((option) => (
            <button
              key={option.key}
              onClick={() => handleAccentClick(option.key)}
              className={`jarvis-tap flex flex-col items-center gap-1.5 rounded-lg border px-3 py-2 ${
                accent === option.key
                  ? "border-[var(--accent)] dark:shadow-[0_0_10px_-2px_var(--accent-glow)]"
                  : "border-black/[.08] dark:border-white/[.145]"
              }`}
            >
              <span
                className="h-8 w-8 rounded-full"
                style={{ background: option.swatch }}
              />
              <span className="text-xs text-zinc-600 dark:text-zinc-300">
                {option.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-base font-semibold text-black dark:text-zinc-50">
            How Bingus should talk
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Tell it how to behave, what tone to use, or specific words to
            use or avoid. This applies everywhere. You can also add
            instructions specific to one category below.
          </p>
        </div>

        <form action={handleInstructionsSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
              What you want Bingus to know
            </label>
            <textarea
              name="global_instructions"
              defaultValue={settings.global_instructions ?? ""}
              rows={4}
              placeholder="e.g. Keep replies short. Never use the word 'delve'. Call me by my first name."
              className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus:border-[var(--accent)]"
            />
          </div>

          <Card className="flex flex-col gap-4 p-4">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Per-category instructions (optional, added on top of the above)
            </p>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                School
              </label>
              <textarea
                name="school_instructions"
                defaultValue={settings.school_instructions ?? ""}
                rows={2}
                className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                Life
              </label>
              <textarea
                name="life_instructions"
                defaultValue={settings.life_instructions ?? ""}
                rows={2}
                className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                Work
              </label>
              <textarea
                name="work_instructions"
                defaultValue={settings.work_instructions ?? ""}
                rows={2}
                className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50 dark:focus:border-[var(--accent)]"
              />
            </div>
          </Card>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={isPending} className="self-start">
              {isPending ? "Saving..." : "Save"}
            </Button>
            {savedInstructions && (
              <span className="text-xs text-zinc-500 dark:text-[var(--accent)]">
                Saved.
              </span>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
