"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createTask(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = (formData.get("title") as string)?.trim();
  const projectId = formData.get("project_id") as string;
  const dueDate = formData.get("due_date") as string;
  const status = (formData.get("status") as string) || "todo";

  if (!title) throw new Error("Task title is required");

  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    project_id: projectId || null,
    title,
    due_date: dueDate || null,
    status,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/tasks");
}

export async function updateTask(id: string, formData: FormData) {
  const supabase = await createClient();

  const title = (formData.get("title") as string)?.trim();
  const projectId = formData.get("project_id") as string;
  const dueDate = formData.get("due_date") as string;
  const status = (formData.get("status") as string) || "todo";

  if (!title) throw new Error("Task title is required");

  const { error } = await supabase
    .from("tasks")
    .update({
      title,
      project_id: projectId || null,
      due_date: dueDate || null,
      status,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/tasks");
}

export async function deleteTask(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/tasks");
}

export async function toggleTaskStatus(id: string, done: boolean) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("tasks")
    .update({ status: done ? "done" : "todo" })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/tasks");
}
