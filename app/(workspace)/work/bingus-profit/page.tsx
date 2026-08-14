import { createClient } from "@/lib/supabase/server";
import ProfitSummary from "@/components/work/ProfitSummary";

export default async function BingusProfitPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: items } = await supabase
    .from("resale_items")
    .select("id, title, cost, listed_price, sale_price, fees, status, sale_date")
    .eq("user_id", user!.id);

  const all = items ?? [];
  const sold = all.filter((i) => i.status === "sold");
  const listed = all.filter((i) => i.status === "listed");
  const notSold = all.filter((i) => i.status !== "sold");

  const totalSpent = all.reduce((sum, i) => sum + (i.cost ?? 0), 0);
  const totalRevenue = sold.reduce((sum, i) => sum + (i.sale_price ?? 0), 0);
  const totalFees = sold.reduce((sum, i) => sum + (i.fees ?? 0), 0);
  const soldCost = sold.reduce((sum, i) => sum + (i.cost ?? 0), 0);
  const netProfit = totalRevenue - totalFees - soldCost;
  const estimatedIncome = listed.reduce((sum, i) => sum + (i.listed_price ?? 0), 0);
  const tiedUpInStock = notSold.reduce((sum, i) => sum + (i.cost ?? 0), 0);

  const soldItems = sold
    .slice()
    .sort((a, b) => (b.sale_date ?? "").localeCompare(a.sale_date ?? ""))
    .map((i) => ({
      id: i.id,
      title: i.title,
      cost: i.cost ?? 0,
      sale_price: i.sale_price,
      fees: i.fees ?? 0,
      sale_date: i.sale_date,
    }));

  return (
    <ProfitSummary
      totalSpent={totalSpent}
      totalRevenue={totalRevenue}
      totalFees={totalFees}
      netProfit={netProfit}
      estimatedIncome={estimatedIncome}
      tiedUpInStock={tiedUpInStock}
      soldItems={soldItems}
    />
  );
}
