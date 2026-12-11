"use client";

import { Ic } from "@/components/ui/kit";

import { useAsk } from "./AskProvider";

/** The one place Ask Inroad opens from: always in the sticky top bar, so it never covers content. */
export function AskButton() {
  const { show } = useAsk();
  return (
    <button
      type="button"
      onClick={() => show()}
      aria-label="Ask Inroad"
      className="inline-flex h-8 shrink-0 items-center gap-2 rounded-sm bg-ink px-3 text-sm font-sans-semibold text-on-ink transition duration-fast ease-standard hover:bg-ink/85 active:translate-y-px"
    >
      <Ic n="spark" size="s" />
      <span className="sm:hidden">Ask</span>
      <span className="hidden sm:inline">Ask Inroad</span>
      <kbd className="hidden rounded-sm bg-on-ink/15 px-1.5 text-2xs font-mono sm:inline">
        Ctrl J
      </kbd>
    </button>
  );
}
