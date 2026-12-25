"use client";

import { Logo } from "@/components/ui/Logo";

import { useAsk } from "./AskProvider";

/** The one place Ask InRoad opens from: always in the sticky top bar, so it never covers content. */
export function AskButton() {
  const { show } = useAsk();
  return (
    <button
      type="button"
      onClick={() => show()}
      aria-label="Ask InRoad"
      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-sm border border-line-strong bg-surface px-3 text-sm font-sans-semibold text-ink shadow-sm transition duration-fast ease-standard hover:bg-surface-raised"
    >
      <Logo variant="mark" size="sm" />
      <span className="sm:hidden">Ask</span>
      <span className="hidden sm:inline">Ask InRoad</span>
      <kbd className="hidden rounded-sm bg-surface-raised px-1.5 text-2xs font-mono sm:inline">
        Ctrl J
      </kbd>
    </button>
  );
}
