"use client";

import { useAsk } from "@/components/composed/ask/AskProvider";

/** Opens Ask IntroLee from under Home. A phone has Ask in its top bar, so this is for
 * wider screens. */
export function HomeAsk() {
  const ask = useAsk();
  return (
    <button
      type="button"
      onClick={() => ask.show()}
      className="flex w-full items-center justify-between gap-3 rounded-card border border-accent-line bg-surface px-4 py-3 text-left text-sm text-ink-muted shadow-pop max-md:hidden"
    >
      Ask, or say who you want to meet
      <span className="font-sans-semibold text-accent">Ask IntroLee</span>
    </button>
  );
}
