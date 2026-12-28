"use client";

import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";
import { useSpeechSupported } from "@/hooks/useSpeechInput";

import { useAsk } from "./AskProvider";

/** The one place Ask Inroad opens from: always in the sticky top bar, so it never covers content. */
export function AskButton() {
  const { show } = useAsk();
  const speech = useSpeechSupported();
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => show()}
        aria-label="Ask Inroad"
        className="inline-flex h-9 max-sm:h-11 shrink-0 items-center gap-2 rounded-sm border border-line bg-surface px-3 text-sm font-sans-semibold text-ink shadow-sm transition duration-fast ease-standard hover:bg-surface-raised"
      >
        <Logo variant="mark" size="sm" />
        <span className="sm:hidden">Ask</span>
        <span className="hidden sm:inline">Ask Inroad</span>
        <kbd className="hidden rounded-sm bg-surface-raised px-1.5 text-2xs font-mono sm:inline">
          Ctrl J
        </kbd>
      </button>
      {speech ? (
        <button
          type="button"
          aria-label="Talk to Inroad"
          onClick={() => show(undefined, { talk: true })}
          className="grid h-9 w-9 place-items-center rounded-sm border border-line bg-surface text-accent shadow-sm hover:bg-surface-raised max-sm:h-11 max-sm:w-11"
        >
          <Ic n="mic" size="s" />
        </button>
      ) : null}
    </div>
  );
}
