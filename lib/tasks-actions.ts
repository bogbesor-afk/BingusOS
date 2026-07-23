"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

function revalidateFor(projectId: string | null, goalId?: string | null) {
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
    revalidatePath(`/projects/${projectId}/tasks`);
  } else {
    revalidatePath("/inbox");
    revalidatePath("/inbox/tasks");
  }
  if (goalId) revalidatePath(`/goals/${goalId}`);
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/search");
}

export async function createTask(projectId: string | null, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = (formData.get("title") as string)?.trim();
  const dueDate = formData.get("due_date") as string;
  const status = (formData.get("status") as string) || "todo";
  const goalId = (formData.get("goal_id") as string) || null;

  if (!title) throw new Error("Task title is required");

  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    project_id: projectId,
    goal_id: goalId,
    title,
    due_date: dueDate || null,
    status,
  });

  if (error) throw new Error(error.message);

  revalidateFor(projectId, goalId);
}

export async function updateTask(
  id: string,
  projectId: string | null,
  formData: FormData
) {
  const supabase = await createClient();

  const title = (formData.get("title") as string)?.trim();
  const dueDate = formData.get("due_date") as string;
  const status = (formData.get("status") as string) || "todo";
  const goalId = (formData.get("goal_id") as string) || null;

  if (!title) throw new Error("Task title is required");

  const { error } = await supabase
    .from("tasks")
    .update({ title, due_date: dueDate || null, status, goal_id: goalId })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor(projectId, goalId);
}

export async function deleteTask(id: string, projectId: string | null) {
  const supabase = await createClient();

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor(projectId);
}

export async function toggleTaskStatus(
  id: string,
  projectId: string | null,
  done: boolean
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("tasks")
    .update({ status: done ? "done" : "todo" })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor(projectId);
}
