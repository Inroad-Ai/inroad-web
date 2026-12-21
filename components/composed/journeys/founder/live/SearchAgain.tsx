"use client";

import type { ProductRef } from "@/lib/data/founder";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";

import { useStartSearch } from "./SearchGate";

/** Asks first: the new search takes the place of the list on screen. */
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
          We search again with your product as it is saved now. The new results replace this list,
          and it takes about 2 to 3 minutes. To keep this list, export it from the Customers page
          first.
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
