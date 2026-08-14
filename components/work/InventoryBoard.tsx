"use client";

import { useState, useTransition } from "react";
import ItemFormModal from "@/components/work/ItemFormModal";
import ResaleActionModal from "@/components/work/ResaleActionModal";
import { deleteResaleItem, markItemInStock } from "@/lib/resale-actions";

type Item = {
  id: string;
  title: string;
  cost: number;
  listed_price: number | null;
  sale_price: number | null;
  fees: number;
  status: "in_stock" | "listed" | "sold";
  purchase_date: string | null;
  sale_date: string | null;
  notes: string | null;
};

const SECTIONS: { status: Item["status"]; label: string }[] = [
  { status: "in_stock", label: "In Stock" },
  { status: "listed", label: "Listed" },
  { status: "sold", label: "Sold" },
];

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function ItemRow({
  item,
  onOpenAction,
}: {
  item: Item;
  onOpenAction: (mode: "list" | "sell") => void;
}) {
  const [, startTransition] = useTransition();
  const profit =
    item.status === "sold" && item.sale_price != null
      ? item.sale_price - item.cost - item.fees
      : null;

  return (
    <div className="jarvis-tap flex items-center justify-between gap-3 rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-black dark:text-zinc-50">
          {item.title}
        </p>
        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
          Cost {money(item.cost)}
          {item.status !== "in_stock" && item.listed_price != null
            ? ` · Listed ${money(item.listed_price)}`
            : ""}
          {item.status === "sold" && item.sale_price != null
            ? ` · Sold ${money(item.sale_price)}`
            : ""}
        </p>
        {profit != null && (
          <p
            className={`text-xs font-medium ${
              profit >= 0 ? "text-[var(--accent)]" : "text-red-500"
            }`}
          >
            Profit {profit >= 0 ? "" : "-"}
            {money(Math.abs(profit))}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {item.status === "in_stock" && (
          <button
            type="button"
            onClick={() => onOpenAction("list")}
            className="jarvis-tap rounded-full border border-black/[.08] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
          >
            Mark Listed
          </button>
        )}
        {item.status === "listed" && (
          <button
            type="button"
            onClick={() => onOpenAction("sell")}
            className="jarvis-tap rounded-full border border-black/[.08] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
          >
            Mark Sold
          </button>
        )}
        {item.status !== "in_stock" && (
          <button
            type="button"
            onClick={() => startTransition(() => markItemInStock(item.id))}
            className="text-xs text-zinc-400 underline hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
          >
            Undo
          </button>
        )}
        <button
          type="button"
          onClick={() => startTransition(() => deleteResaleItem(item.id))}
          aria-label="Remove item"
          className="text-xs text-zinc-400 hover:text-zinc-600 dark:text-zinc-600 dark:hover:text-zinc-300"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export default function InventoryBoard({ items }: { items: Item[] }) {
  const [adding, setAdding] = useState(false);
  const [actionTarget, setActionTarget] = useState<{
    id: string;
    title: string;
    mode: "list" | "sell";
  } | null>(null);

  const grouped = SECTIONS.map((s) => ({
    ...s,
    items: items.filter((i) => i.status === s.status),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="led-underline text-lg font-semibold text-black dark:text-white">
          Inventory
        </h2>
        <button
          onClick={() => setAdding(true)}
          className="jarvis-tap rounded-full border border-black/[.08] px-3 py-1.5 text-xs font-medium text-black hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-50 dark:hover:bg-white/[.06]"
        >
          + Add item
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-black/[.08] bg-white p-6 text-center text-sm text-zinc-600 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400">
          No items yet. Add what you bought to start tracking it.
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {grouped
            .filter((g) => g.items.length > 0)
            .map((g) => (
              <div key={g.status} className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {g.label} ({g.items.length})
                </h3>
                <div className="flex flex-col gap-2">
                  {g.items.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      onOpenAction={(mode) =>
                        setActionTarget({ id: item.id, title: item.title, mode })
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      <ItemFormModal open={adding} onClose={() => setAdding(false)} />

      <ResaleActionModal
        open={actionTarget !== null}
        onClose={() => setActionTarget(null)}
        mode={actionTarget?.mode ?? "list"}
        itemId={actionTarget?.id ?? null}
        itemTitle={actionTarget?.title ?? ""}
      />
    </div>
  );
}
