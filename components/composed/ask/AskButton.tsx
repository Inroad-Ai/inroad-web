"use client";

import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";
import { useSpeechSupported } from "@/hooks/useSpeechInput";

import { useAsk } from "./AskProvider";

/** The one place Ask IntroLee opens from: always in the sticky top bar, so it never covers content.
 * `talkBelow`: a phone has Talk in the bar at the bottom, so it is not repeated here. */
export function AskButton({ talkBelow = false }: { talkBelow?: boolean }) {
  const { show } = useAsk();
  const speech = useSpeechSupported();
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => show()}
        aria-label="Ask IntroLee"
        className="inline-flex h-9 shrink-0 touch:h-11 items-center gap-2 rounded-sm border border-line bg-surface px-3 text-sm font-sans-semibold text-ink shadow-sm transition duration-fast ease-standard hover:bg-surface-raised"
      >
        <Logo variant="mark" size="sm" />
        <span className="sm:hidden">Ask</span>
        <span className="hidden sm:inline">Ask IntroLee</span>
        <kbd className="hidden rounded-sm bg-surface-raised px-1.5 text-2xs font-mono sm:inline">
          Ctrl J
        </kbd>
      </button>
      {speech ? (
        <button
          type="button"
          aria-label="Talk to IntroLee"
          onClick={() => show(undefined, { talk: true })}
          className={`grid h-9 w-9 place-items-center rounded-sm border border-line bg-surface text-accent shadow-sm hover:bg-surface-raised touch:h-11 touch:w-11 ${talkBelow ? "max-md:hidden" : ""}`}
        >
          <Ic n="mic" size="s" />
        </button>
      ) : null}
    </div>
  );
}
