import type { SupabaseClient } from "@supabase/supabase-js";

export type Category = "school" | "life" | "work";

export const CATEGORY_LABELS: Record<Category, string> = {
  school: "School",
  life: "Life",
  work: "Work",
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
