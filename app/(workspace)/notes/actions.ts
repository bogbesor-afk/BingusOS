"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createNote(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();
  const projectId = formData.get("project_id") as string;

  const { error } = await supabase.from("notes").insert({
    user_id: user.id,
    project_id: projectId || null,
    title: title || null,
    content: content || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/notes");
}

export async function updateNote(id: string, formData: FormData) {
  const supabase = await createClient();

  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();
  const projectId = formData.get("project_id") as string;

  const { error } = await supabase
    .from("notes")
    .update({
      title: title || null,
      content: content || null,
      project_id: projectId || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/notes");
}

export async function deleteNote(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("notes").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/notes");
}
