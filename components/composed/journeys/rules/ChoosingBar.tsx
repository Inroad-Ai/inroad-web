"use client";

import { Button } from "@/components/ui/Button";

/** What the sliders do and the way to keep it, held at the bottom of a phone's screen while
 * the list they change is further down the page. */
export function ChoosingBar({
  summary,
  busy,
  previewId,
  onSave,
  onBack,
}: {
  summary: string;
  busy: boolean;
  /** The element that lists who moves. */
  previewId: string;
  onSave: () => void;
  onBack: () => void;
}) {
  return (
    <div
      role="region"
      aria-label="Your changes"
      className="sticky bottom-tabbar z-20 mt-4 grid grid-cols-1 gap-2 rounded-card border border-accent-line bg-surface p-3 shadow-pop md:bottom-3"
    >
      <div className="flex items-center gap-3 text-sm">
        <p role="status" className="min-w-0 flex-1 text-ink">
          {summary}
        </p>
        <Button
          variant="ghost"
          className="-mr-2 !px-2 !text-accent"
          onClick={() => document.getElementById(previewId)?.scrollIntoView({ block: "center" })}
        >
          See who
        </Button>
      </div>
      <div className="flex gap-2">
        <Button variant="quiet" className="border-solid" onClick={onBack}>
          Go back
        </Button>
        <Button className="flex-1" loading={busy} onClick={onSave}>
          Use these from now on
        </Button>
      </div>
    </div>
  );
}
