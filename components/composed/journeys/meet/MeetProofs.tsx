"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";

export interface ProofCard {
  id: string;
  tag: string;
  title: string;
  text: string;
  quoted: boolean;
  from: string;
  href: string | null;
}

export const TAG =
  "inline-block rounded-sm border border-accent-line bg-accent-subtle px-1.5 text-xs font-sans-semibold text-accent-hover";

function Card({
  card,
  on,
  onSelect,
}: {
  card: ProofCard;
  on: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <article
      data-proof={card.id}
      className={`rounded-card border-2 bg-surface p-4 ${on ? "border-accent" : "border-line"}`}
    >
      <button type="button" aria-pressed={on} onClick={() => onSelect(card.id)} className="w-full">
        <span className="flex items-center gap-2.5">
          {card.tag ? <span className={TAG}>{card.tag}</span> : null}
          <span className="text-sm font-sans-semibold text-ink">{card.title}</span>
        </span>
        <span className="mt-2 block break-words text-sm text-ink">
          {card.quoted ? `“${card.text}”` : card.text}
        </span>
      </button>
      {card.from ? (
        <p className="mt-2 text-xs text-ink-muted">
          {card.href ? (
            <TextLink href={card.href} external>
              {card.from}
            </TextLink>
          ) : (
            card.from
          )}
        </p>
      ) : null}
    </article>
  );
}

/** What the message can stand on: what was read about them, and what of hers it uses. */
export function MeetProofs({
  first,
  loading,
  theirs,
  yours,
  selected,
  onSelect,
}: {
  first: string;
  loading: boolean;
  theirs: ProofCard[];
  yours: ProofCard[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid content-start gap-6">
      <section className="grid content-start gap-3">
        <h2 className="text-base font-sans-semibold text-ink">
          {first ? `What we read about ${first}` : "What we found"}
        </h2>
        {loading ? (
          <>
            <Skeleton className="h-28 w-full !rounded-card" />
            <Skeleton className="h-28 w-full !rounded-card" />
          </>
        ) : theirs.length === 0 ? (
          <p className="text-sm text-ink-muted">Nothing we can quote about them yet.</p>
        ) : (
          theirs.map((card) => (
            <Card key={card.id} card={card} on={card.id === selected} onSelect={onSelect} />
          ))
        )}
      </section>
      {yours.length > 0 ? (
        <section className="grid content-start gap-3">
          <h2 className="text-base font-sans-semibold text-ink">About you</h2>
          {yours.map((card) => (
            <Card key={card.id} card={card} on={card.id === selected} onSelect={onSelect} />
          ))}
        </section>
      ) : null}
    </div>
  );
}
