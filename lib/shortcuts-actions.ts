"use server";

import { createClient } from "@/lib/supabase/server";
import { CATEGORY_HOME_PATHS, type Category } from "@/lib/categories";
import { revalidatePath } from "next/cache";

export async function createShortcut(category: Category, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const label = (formData.get("label") as string)?.trim();
  const url = (formData.get("url") as string)?.trim();
  const imageUrl = (formData.get("image_url") as string)?.trim();

  if (!label || !url) throw new Error("Label and link are required");

  const { error } = await supabase.from("link_shortcuts").insert({
    user_id: user.id,
    category,
    label,
    url,
    image_url: imageUrl || null,
  });

  if (error) throw new Error(error.message);

  CATEGORY_HOME_PATHS[category].forEach((p) => revalidatePath(p));
}

export async function deleteShortcut(id: string, category: Category) {
  const supabase = await createClient();

  const { error } = await supabase.from("link_shortcuts").delete().eq("id", id);

  if (error) throw new Error(error.message);

  CATEGORY_HOME_PATHS[category].forEach((p) => revalidatePath(p));
}
