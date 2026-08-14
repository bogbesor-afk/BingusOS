"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

function revalidateWork() {
  revalidatePath("/work/bingus-inventory");
  revalidatePath("/work/bingus-profit");
}

export async function createResaleItem(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const title = (formData.get("title") as string)?.trim();
  const cost = Number.parseFloat(formData.get("cost") as string) || 0;
  const purchaseDate = (formData.get("purchase_date") as string) || null;
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!title) throw new Error("Give the item a name");

  const { error } = await supabase.from("resale_items").insert({
    user_id: user.id,
    title,
    cost,
    purchase_date: purchaseDate,
    notes,
    status: "in_stock",
  });

  if (error) throw new Error(error.message);

  revalidateWork();
}

export async function markItemListed(id: string, listedPrice: number | null) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("resale_items")
    .update({ status: "listed", listed_price: listedPrice })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateWork();
}

export async function markItemSold(
  id: string,
  salePrice: number,
  fees: number
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("resale_items")
    .update({
      status: "sold",
      sale_price: salePrice,
      fees,
      sale_date: new Date().toISOString().slice(0, 10),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateWork();
}

export async function markItemInStock(id: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("resale_items")
    .update({ status: "in_stock", listed_price: null, sale_price: null, sale_date: null })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateWork();
}

export async function deleteResaleItem(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("resale_items").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidateWork();
}
