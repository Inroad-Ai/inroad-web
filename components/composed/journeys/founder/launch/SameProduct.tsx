"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { ExistingProduct } from "@/lib/data/founder";
import { chooseProduct } from "@/lib/founder/selected-product";

import { useStartSearch } from "../live/SearchGate";

/** Shown instead of adding a product the founder already has: nothing is saved or searched
 * until they pick one of these. */
export function SameProduct({
  existing,
  adding,
  problem,
  onSearching,
  onAdd,
  onLeave,
}: {
  existing: ExistingProduct;
  /** The second copy is being saved. */
  adding: boolean;
  problem: string | null;
  /** A new search of the product they have has started. */
  onSearching: () => void;
  onAdd: () => void;
  onLeave?: () => void;
}) {
  const router = useRouter();
  const { target, name, searchable } = existing;
  const { start, busy, error } = useStartSearch(target);
  const box = useRef<HTMLElement>(null);
  useEffect(() => box.current?.focus(), []);

  const choose = () => chooseProduct(target.goalId, target.productId);

  function open() {
    choose();
    onLeave?.();
    router.push("/companies");
  }

  async function findMore() {
    if (!(await start())) return;
    choose();
    onSearching();
  }

  const failed = error ?? problem;
  return (
    <section
      ref={box}
      tabIndex={-1}
      aria-labelledby="same-product"
      className="flex gap-3 rounded-card border border-accent-line bg-accent-subtle p-4 outline-none"
    >
      <span className="shrink-0 text-accent">
        <Ic n="info" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="same-product" className="break-words text-base font-sans-semibold text-ink">
          {`You already have ${name}`}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {searchable
            ? "Finding more companies keeps your list, skips the companies on it, and uses the buyers and places you saved. "
            : null}
          Adding it again makes a second product with an empty list and a new search.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="sm" disabled={busy || adding} onClick={open}>
            Open it
          </Button>
          {searchable ? (
            <Button
              size="sm"
              variant="quiet"
              loading={busy}
              disabled={adding}
              onClick={() => void findMore()}
            >
              Find more companies
            </Button>
          ) : null}
          <Button size="sm" variant="ghost" loading={adding} disabled={busy} onClick={onAdd}>
            Add it anyway
          </Button>
        </div>
        {failed ? <Notice className="mt-3">{failed}</Notice> : null}
      </div>
    </section>
  );
}
