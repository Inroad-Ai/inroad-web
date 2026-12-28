"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import type { ChoosingPreview, Weights } from "@/lib/api-client/meet-people";
import { movesSummary, whyHere, whyMoved } from "@/lib/data/choosing-reasons";

import { MoveRow } from "./MoveRow";

const SHOWN = 5;

/** The list in the order the new rules would give it, with why each person moved. Nothing
 * is saved yet. `tried` is the weights this preview was worked out with. */
export function WhatChanges({
  id,
  preview,
  saved,
  tried,
  changed,
  waiting,
}: {
  id: string;
  preview: ChoosingPreview;
  saved: Weights;
  tried: Weights;
  changed: boolean;
  waiting: boolean;
}) {
  const [all, setAll] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const people = [...(preview.people ?? [])].sort((a, b) => a.after - b.after);
  const shown = all ? people : people.slice(0, SHOWN);
  const out = preview.left_out ?? [];
  const summary = changed
    ? `${movesSummary(people)} Nothing is saved yet.`
    : "Your list as it is now. Move a slider to see who goes up, who goes down and why.";
  return (
    <section id={id} className="rounded-card border border-accent-line p-4">
      <h2 className="font-sans-semibold text-ink">What changes</h2>
      <p className="mt-1 text-sm text-ink-muted" role="status">
        {waiting ? "Working out the new order." : summary}
      </p>
      {people.length ? (
        <ol className="mt-2 divide-y divide-line" aria-busy={waiting}>
          {shown.map((person) => (
            <MoveRow
              key={person.person_id}
              person={person}
              reason={changed ? whyMoved(person, people, saved, tried) : whyHere(person, tried)}
              weights={tried}
              changed={changed}
              open={openId === person.person_id}
              onToggle={() => setOpenId(openId === person.person_id ? null : person.person_id)}
            />
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">Nobody would be on your list.</p>
      )}
      {people.length > SHOWN ? (
        <Button
          size="sm"
          variant="quiet"
          className="mt-2 border-solid max-sm:h-11"
          aria-expanded={all}
          onClick={() => setAll(!all)}
        >
          {all ? `Show the first ${SHOWN}` : `Show all ${people.length}`}
        </Button>
      ) : null}
      {out.length ? (
        <p className="mt-3 border-t border-line pt-3 text-sm text-ink-muted">
          Left out because of their job title: {out.map((person) => person.name).join(", ")}
        </p>
      ) : null}
    </section>
  );
}
