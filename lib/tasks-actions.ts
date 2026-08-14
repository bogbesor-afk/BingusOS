"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { CATEGORY_HOME_PATHS, type Category } from "@/lib/categories";
import { revalidatePath } from "next/cache";

export async function deleteTask(id: string, category: Category) {
  const supabase = createAdminClient();

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) throw new Error(error.message);

  CATEGORY_HOME_PATHS[category].forEach((p) => revalidatePath(p));
}

export async function toggleTaskStatus(
  id: string,
  category: Category,
  done: boolean
) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("tasks")
    .update({ status: done ? "done" : "todo" })
    .eq("id", id);

  if (error) throw new Error(error.message);

  CATEGORY_HOME_PATHS[category].forEach((p) => revalidatePath(p));
}
