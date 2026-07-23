"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

function revalidateFor(projectId: string | null) {
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
    revalidatePath(`/projects/${projectId}/notes`);
  } else {
    revalidatePath("/inbox");
    revalidatePath("/inbox/notes");
  }
  revalidatePath("/dashboard");
  revalidatePath("/search");
}

export async function createNote(projectId: string | null, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();

  const { error } = await supabase.from("notes").insert({
    user_id: user.id,
    project_id: projectId,
    title: title || null,
    content: content || null,
  });

  if (error) throw new Error(error.message);

  revalidateFor(projectId);
}

export async function updateNote(
  id: string,
  projectId: string | null,
  formData: FormData
) {
  const supabase = await createClient();

  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();

  const { error } = await supabase
    .from("notes")
    .update({
      title: title || null,
      content: content || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor(projectId);
}

export async function deleteNote(id: string, projectId: string | null) {
  const supabase = await createClient();

  const { error } = await supabase.from("notes").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor(projectId);
}
