import { createClient } from "@/lib/supabase/server";
import InventoryBoard from "@/components/work/InventoryBoard";

export default async function BingusInventoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: items } = await supabase
    .from("resale_items")
    .select("id, title, cost, listed_price, sale_price, fees, status, purchase_date, sale_date, notes")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return <InventoryBoard items={items ?? ([] as never)} />;
}
