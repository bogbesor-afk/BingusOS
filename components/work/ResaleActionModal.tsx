"use client";

import { useState, useTransition } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { markItemListed, markItemSold } from "@/lib/resale-actions";

export default function ResaleActionModal({
  open,
  onClose,
  mode,
  itemId,
  itemTitle,
}: {
  open: boolean;
  onClose: () => void;
  mode: "list" | "sell";
  itemId: string | null;
  itemTitle: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    if (!itemId) return;
    setError(null);
    startTransition(async () => {
      try {
        if (mode === "list") {
          const listedPriceRaw = formData.get("listed_price") as string;
          const listedPrice = listedPriceRaw ? Number.parseFloat(listedPriceRaw) : null;
          await markItemListed(itemId, listedPrice);
        } else {
          const salePrice = Number.parseFloat(formData.get("sale_price") as string) || 0;
          const fees = Number.parseFloat(formData.get("fees") as string) || 0;
          await markItemSold(itemId, salePrice, fees);
        }
        onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="led-underline mb-1 text-lg font-semibold text-black dark:text-zinc-50">
        {mode === "list" ? "Mark as listed" : "Mark as sold"}
      </h2>
      <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">{itemTitle}</p>
      <form action={handleSubmit} className="flex flex-col gap-3">
        {mode === "list" ? (
          <div>
            <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
              Listed price on Depop (optional)
            </label>
            <input
              name="listed_price"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
            />
          </div>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                Sale price
              </label>
              <input
                name="sale_price"
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="0.00"
                className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                Fees (Depop cut, shipping you covered, etc.)
              </label>
              <input
                name="fees"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                className="w-full rounded-md border border-black/[.08] px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/[.145] dark:bg-black dark:text-zinc-50"
              />
            </div>
          </>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
