"use client";

import type { ProductRef } from "@/lib/data/founder";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";

import { useStartSearch } from "./SearchGate";

/** Asks first: a new search costs a few minutes, and adds to the list instead of replacing it. */
export function SearchAgain({
  target,
  label = "Find more companies",
  variant = "primary",
}: {
  target: ProductRef;
  /** The words on the button that asks. */
  label?: string;
  variant?: "primary" | "quiet";
}) {
  const [asking, setAsking] = useState(false);
  const { start, busy, error } = useStartSearch(target);
  async function startAndClose() {
    if (await start()) setAsking(false);
  }
  return (
    <>
      <Button size="sm" variant={variant} onClick={() => setAsking(true)}>
        {label}
      </Button>
      <Modal open={asking} onClose={() => setAsking(false)} title="Find more companies?">
        <p className="text-sm text-ink-muted">
          We search again with your product as it is saved now, skip the companies you already have,
          and it takes about 2 to 3 minutes. New companies, competitors and investors join your
          lists; nothing you have now is removed. Pick one search or all of them with Show.
        </p>
        {error ? (
          <Notice boxed className="mt-4">
            {error}
          </Notice>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button loading={busy} onClick={() => void startAndClose()}>
            Start the search
          </Button>
          <Button href="/product?tab=details" variant="ghost">
            Edit product
          </Button>
          <Button variant="ghost" onClick={() => setAsking(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}
