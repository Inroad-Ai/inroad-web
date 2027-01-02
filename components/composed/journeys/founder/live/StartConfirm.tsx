"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import type { ProductRef } from "@/lib/data/founder";
import { SEARCH_WORDS, type SearchTask } from "@/lib/founder/more";

import { useStartSearch } from "./SearchGate";

/** A button for a search that costs time and credits: it says what will happen and asks first. */
export function StartConfirm({
  target,
  task,
  label,
  variant = "primary",
  size = "sm",
}: {
  target: ProductRef;
  task: SearchTask;
  /** The words on the button, when they differ from the search's own. */
  label?: string;
  variant?: "primary" | "quiet";
  size?: "sm" | "md";
}) {
  const [asking, setAsking] = useState(false);
  const { start, busy, error } = useStartSearch(target, task);
  const words = SEARCH_WORDS[task];
  async function startAndClose() {
    if (await start()) setAsking(false);
  }
  return (
    <>
      <Button size={size} variant={variant} onClick={() => setAsking(true)}>
        {label ?? words.button}
      </Button>
      <Modal open={asking} onClose={() => setAsking(false)} title={words.title}>
        <p className="text-sm text-ink-muted">{words.body}</p>
        {error ? (
          <Notice boxed className="mt-4">
            {error}
          </Notice>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button loading={busy} onClick={() => void startAndClose()}>
            {task === "check" ? words.button : "Start the search"}
          </Button>
          {task === "check" ? null : (
            <Button href="/product?tab=details" variant="ghost">
              Edit product
            </Button>
          )}
          <Button variant="ghost" onClick={() => setAsking(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}
