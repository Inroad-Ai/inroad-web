"use client";

import type { ProductRef } from "@/lib/data/founder";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";

import { useStartSearch } from "./SearchGate";

/** Asks first: a new search costs a few minutes, and adds to the list instead of replacing it. */
export function SearchAgain({ target }: { target: ProductRef }) {
  const [asking, setAsking] = useState(false);
  const { start, busy, error } = useStartSearch(target);
  return (
    <>
      <Button size="sm" variant="quiet" onClick={() => setAsking(true)}>
        Search again
      </Button>
      <Modal open={asking} onClose={() => setAsking(false)} title="Search again?">
        <p className="text-sm text-ink-muted">
          We search again with your product as it is saved now, skipping the leads you already have,
          and it takes about 2 to 3 minutes. New leads, competitors and investors join your lists;
          nothing you have now is removed. Pick one search or all of them with Show.
        </p>
        {error ? (
          <Notice boxed className="mt-4">
            {error}
          </Notice>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button loading={busy} onClick={() => void start()}>
            Search again
          </Button>
          <Button href="/product" variant="ghost">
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
