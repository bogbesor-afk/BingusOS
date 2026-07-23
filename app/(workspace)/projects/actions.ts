"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();

  if (!name) throw new Error("Project name is required");

  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    name,
    description: description || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}

export async function updateProject(id: string, formData: FormData) {
  const supabase = await createClient();

  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();

  if (!name) throw new Error("Project name is required");

  const { error } = await supabase
    .from("projects")
    .update({ name, description: description || null })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}

export async function deleteProject(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}
