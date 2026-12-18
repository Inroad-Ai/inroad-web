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
          The new results replace this list, and it takes about 2 to 3 minutes. Export the list
          first if you want to keep it.
        </p>
        {error ? (
          <Notice boxed className="mt-4">
            {error}
          </Notice>
        ) : null}
        <div className="mt-5 flex gap-2">
          <Button loading={busy} onClick={() => void start()}>
            Search again
          </Button>
          <Button variant="ghost" onClick={() => setAsking(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}
