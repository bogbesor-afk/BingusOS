import type { SupabaseClient } from "@supabase/supabase-js";

export type Category = "school" | "life" | "work";

export const CATEGORY_LABELS: Record<Category, string> = {
  school: "School",
  life: "Life",
  work: "Work",
};

// Every page per category that reads tasks/shortcuts, so shared actions
// (toggling a task, adding a shortcut) revalidate all of them instead of
// assuming every category has exactly one "home" view like School's
// college-bingus. Life has two: BingusThings and BingusCalendar both show
// task data.
export const CATEGORY_HOME_PATHS: Record<Category, string[]> = {
  school: ["/school/college-bingus"],
  life: ["/life/bingus-things", "/life/bingus-calendar"],
  work: ["/work/bingus-inventory"],
};

export async function getOrCreateCategoryProject(
  supabase: SupabaseClient,
  userId: string,
  category: Category
): Promise<string> {
  const { data: existing } = await supabase
    .from("projects")
    .select("id")
    .eq("user_id", userId)
    .eq("category", category)
    .maybeSingle();

  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("projects")
    .insert({ user_id: userId, name: CATEGORY_LABELS[category], category })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  return created.id;
}
