"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

function revalidateFor(goalId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/today");
  if (goalId) revalidatePath(`/goals/${goalId}`);
}

export async function createGoal(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const targetDate = formData.get("target_date") as string;

  if (!title) throw new Error("Goal title is required");

  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    title,
    description: description || null,
    target_date: targetDate || null,
  });

  if (error) throw new Error(error.message);

  revalidateFor();
}

export async function updateGoal(id: string, formData: FormData) {
  const supabase = await createClient();

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const targetDate = formData.get("target_date") as string;

  if (!title) throw new Error("Goal title is required");

  const { error } = await supabase
    .from("goals")
    .update({
      title,
      description: description || null,
      target_date: targetDate || null,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor(id);
}

export async function deleteGoal(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("goals").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor();
}

export async function toggleGoalStatus(id: string, done: boolean) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("goals")
    .update({ status: done ? "done" : "active" })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateFor(id);
}
