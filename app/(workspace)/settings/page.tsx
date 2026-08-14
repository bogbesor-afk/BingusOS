import { getUserSettings } from "@/lib/settings-actions";
import SettingsForm from "@/components/settings/SettingsForm";

export default async function SettingsPage() {
  const settings = await getUserSettings();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold text-black dark:text-zinc-50">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Personalize how BingusSchool looks and how the AI behaves.
        </p>
      </div>
      <SettingsForm settings={settings} />
    </div>
  );
}
