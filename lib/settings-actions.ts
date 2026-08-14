"use server";

import { createAdminClient, getOwnerUserId } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export type AccentColor = "thestrongest" | "hysteric" | "erd" | "supreme" | "nofaith" | "stussy";

export type UserSettings = {
  accent_color: AccentColor;
  global_instructions: string | null;
  school_instructions: string | null;
};

const DEFAULT_SETTINGS: UserSettings = {
  accent_color: "thestrongest",
  global_instructions: null,
  school_instructions: null,
};

export async function getUserSettings(): Promise<UserSettings> {
  const supabase = createAdminClient();
  const ownerId = await getOwnerUserId();

  const { data } = await supabase
    .from("user_settings")
    .select("accent_color, global_instructions, school_instructions")
    .eq("user_id", ownerId)
    .maybeSingle();

  return data ? (data as UserSettings) : DEFAULT_SETTINGS;
}

export async function updateAccentColor(color: AccentColor) {
  const supabase = createAdminClient();
  const ownerId = await getOwnerUserId();

  const { error } = await supabase
    .from("user_settings")
    .upsert(
      { user_id: ownerId, accent_color: color },
      { onConflict: "user_id" }
    );

  if (error) throw new Error(error.message);

  revalidatePath("/", "layout");
}

export async function updateInstructions(formData: FormData) {
  const supabase = createAdminClient();
  const ownerId = await getOwnerUserId();

  const globalInstructions = (formData.get("global_instructions") as string)?.trim() || null;
  const schoolInstructions = (formData.get("school_instructions") as string)?.trim() || null;

  const { error } = await supabase.from("user_settings").upsert(
    {
      user_id: ownerId,
      global_instructions: globalInstructions,
      school_instructions: schoolInstructions,
    },
    { onConflict: "user_id" }
  );

  if (error) throw new Error(error.message);

  revalidatePath("/settings");
}
