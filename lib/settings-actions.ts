"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type AccentColor = "thestrongest" | "hysteric" | "erd" | "supreme" | "nofaith" | "stussy";

export type UserSettings = {
  accent_color: AccentColor;
  global_instructions: string | null;
  school_instructions: string | null;
  life_instructions: string | null;
  work_instructions: string | null;
};

const DEFAULT_SETTINGS: UserSettings = {
  accent_color: "thestrongest",
  global_instructions: null,
  school_instructions: null,
  life_instructions: null,
  work_instructions: null,
};

export async function getUserSettings(): Promise<UserSettings> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return DEFAULT_SETTINGS;

  const { data } = await supabase
    .from("user_settings")
    .select(
      "accent_color, global_instructions, school_instructions, life_instructions, work_instructions"
    )
    .eq("user_id", user.id)
    .maybeSingle();

  return data ? (data as UserSettings) : DEFAULT_SETTINGS;
}

export async function updateAccentColor(color: AccentColor) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("user_settings")
    .upsert(
      { user_id: user.id, accent_color: color },
      { onConflict: "user_id" }
    );

  if (error) throw new Error(error.message);

  revalidatePath("/", "layout");
}

export async function updateInstructions(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const globalInstructions = (formData.get("global_instructions") as string)?.trim() || null;
  const schoolInstructions = (formData.get("school_instructions") as string)?.trim() || null;
  const lifeInstructions = (formData.get("life_instructions") as string)?.trim() || null;
  const workInstructions = (formData.get("work_instructions") as string)?.trim() || null;

  const { error } = await supabase.from("user_settings").upsert(
    {
      user_id: user.id,
      global_instructions: globalInstructions,
      school_instructions: schoolInstructions,
      life_instructions: lifeInstructions,
      work_instructions: workInstructions,
    },
    { onConflict: "user_id" }
  );

  if (error) throw new Error(error.message);

  revalidatePath("/settings");
}
