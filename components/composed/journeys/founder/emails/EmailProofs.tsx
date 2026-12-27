"use client";

import { TextLink } from "@/components/ui/TextLink";
import type { EmailProof } from "@/lib/founder/emails";

import { SoonTag } from "../SoonTag";

export const PROOF_TAG =
  "inline-block rounded-sm border border-accent-line bg-accent-subtle px-1.5 text-xs font-sans-semibold text-accent-hover";

function ProofCard({
  proof,
  on,
  onSelect,
}: {
  proof: EmailProof;
  on: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <article
      data-proof={proof.id}
      className={`rounded-card border-2 bg-surface p-4 ${on ? "border-accent" : "border-line"}`}
    >
      <button
        type="button"
        aria-pressed={on}
        onClick={() => onSelect(proof.id)}
        className="w-full text-left"
      >
        <span className="flex items-center gap-2.5">
          {proof.tag ? <span className={PROOF_TAG}>{proof.tag}</span> : null}
          <span className="text-sm font-sans-semibold text-ink">{proof.title}</span>
        </span>
        <span className="mt-2 block break-words text-sm text-ink">
          {proof.quoted ? `“${proof.text}”` : proof.text}
        </span>
      </button>
      {proof.from ? (
        <p className="mt-2 text-xs text-ink-muted">
          {proof.href ? (
            <TextLink href={proof.href} external>
              {proof.from}
            </TextLink>
          ) : (
            proof.from
          )}
        </p>
      ) : null}
    </article>
  );
}

/** What the email can stand on: what was read about the company, and what the founder says. */
export function EmailProofs({
  company,
  theirs,
  yours,
  competitors,
  selected,
  onSelect,
}: {
  company: string;
  theirs: EmailProof[];
  yours: EmailProof[];
  competitors: string[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid content-start gap-6">
      <section className="grid content-start gap-3">
        <h2 className="text-base font-sans-semibold text-ink">What {company} says</h2>
        {theirs.length === 0 ? (
          <p className="text-sm text-ink-muted">Nothing we can quote about them yet.</p>
        ) : (
          theirs.map((proof) => (
            <ProofCard
              key={proof.id}
              proof={proof}
              on={proof.id === selected}
              onSelect={onSelect}
            />
          ))
        )}
        {competitors.length > 0 ? (
          <p className="text-sm text-ink-muted">
            Listed as a customer of {competitors.join(", ")}.
          </p>
        ) : null}
      </section>
      {yours.length > 0 ? (
        <section className="grid content-start gap-3">
          <h2 className="text-base font-sans-semibold text-ink">What you say</h2>
          {yours.map((proof) => (
            <ProofCard
              key={proof.id}
              proof={proof}
              on={proof.id === selected}
              onSelect={onSelect}
            />
          ))}
        </section>
      ) : null}
      <div className="flex flex-wrap items-center gap-2 rounded-card border border-dashed border-line p-4">
        <p className="text-sm font-sans-semibold text-ink">Found, not used</p>
        <SoonTag />
      </div>
    </div>
  );
}
