function money(n: number) {
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toFixed(2)}`;
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      <p
        className={`mt-1 text-2xl font-semibold ${
          accent ? "text-[var(--accent)]" : "text-black dark:text-zinc-50"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

type SoldItem = {
  id: string;
  title: string;
  cost: number;
  sale_price: number | null;
  fees: number;
  sale_date: string | null;
};

export default function ProfitSummary({
  totalSpent,
  totalRevenue,
  totalFees,
  netProfit,
  estimatedIncome,
  tiedUpInStock,
  soldItems,
}: {
  totalSpent: number;
  totalRevenue: number;
  totalFees: number;
  netProfit: number;
  estimatedIncome: number;
  tiedUpInStock: number;
  soldItems: SoldItem[];
}) {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Net profit (sold)" value={money(netProfit)} accent />
        <StatCard label="Total spent" value={money(totalSpent)} />
        <StatCard label="Revenue (sold)" value={money(totalRevenue)} />
        <StatCard label="Fees paid" value={money(totalFees)} />
        <StatCard label="Estimated income (listed)" value={money(estimatedIncome)} />
        <StatCard label="Tied up in stock" value={money(tiedUpInStock)} />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="led-underline text-sm font-medium text-zinc-500 dark:text-zinc-300">
          Sold items
        </h3>
        {soldItems.length === 0 ? (
          <div className="rounded-xl border border-black/[.08] bg-white p-6 text-center text-sm text-zinc-600 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400">
            Nothing sold yet.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {soldItems.map((item) => {
              const profit = (item.sale_price ?? 0) - item.cost - item.fees;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-black/[.08] bg-white p-3 text-sm dark:border-white/[.145] dark:bg-zinc-950"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-black dark:text-zinc-50">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Cost {money(item.cost)} · Sold {money(item.sale_price ?? 0)} · Fees{" "}
                      {money(item.fees)}
                      {item.sale_date ? ` · ${item.sale_date}` : ""}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-medium ${
                      profit >= 0 ? "text-[var(--accent)]" : "text-red-500"
                    }`}
                  >
                    {money(profit)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
