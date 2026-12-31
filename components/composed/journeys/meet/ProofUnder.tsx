import { TextLink } from "@/components/ui/TextLink";

import type { ProofCard } from "./MeetProofs";

/** The proof a line stands on, right below it. Used where the cards are not beside the
 * letter, so the line and its proof are read together. */
export function ProofUnder({ card }: { card: ProofCard }) {
  return (
    <div className="ml-2 border-l-2 border-accent py-1 pl-3 text-sm lg:hidden">
      <p className="text-xs text-ink-muted">{card.title}</p>
      <p className="mt-0.5 break-words text-ink">{card.quoted ? `“${card.text}”` : card.text}</p>
      {card.from ? (
        <p className="mt-1 text-xs text-ink-muted">
          {card.href ? (
            <TextLink href={card.href} external className="py-2">
              {card.from}
            </TextLink>
          ) : (
            card.from
          )}
        </p>
      ) : null}
    </div>
  );
}
