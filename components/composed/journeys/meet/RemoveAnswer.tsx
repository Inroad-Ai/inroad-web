"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";

/** Removes the saved words and answer, after asking. */
export function RemoveAnswer({ busy, onRemove }: { busy: boolean; onRemove: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="max-sm:h-11"
          onClick={() => setAsking(true)}
        >
          Remove this answer
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-ink">Remove their words and your answer?</span>
      <Button
        type="button"
        size="sm"
        variant="quiet"
        className="border-solid max-sm:h-11"
        loading={busy}
        onClick={() => {
          setAsking(false);
          onRemove();
        }}
      >
        Yes, remove
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="max-sm:h-11"
        disabled={busy}
        onClick={() => setAsking(false)}
      >
        Keep it
      </Button>
    </div>
  );
}
