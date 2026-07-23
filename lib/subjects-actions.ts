"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateSubject(slot: number, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const name = (formData.get("name") as string)?.trim() ?? "";
  const focusNote = (formData.get("focus_note") as string)?.trim() ?? "";

  const { error } = await supabase
    .from("school_subjects")
    .upsert(
      { user_id: user.id, slot, name, focus_note: focusNote || null },
      { onConflict: "user_id,slot" }
    );

  if (error) throw new Error(error.message);

  revalidatePath("/school/college-bingus");
}
