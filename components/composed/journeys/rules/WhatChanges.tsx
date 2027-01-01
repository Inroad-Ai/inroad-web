"use client";

import { useState } from "react";

import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import type { ChoosingPreview, Weights } from "@/lib/api-client/meet-people";
import { movesSummary, whyHere, whyMoved } from "@/lib/data/choosing-reasons";
import { matchesWords } from "@/lib/data/list-search";
import { needsTools } from "@/lib/list-page";

import { MoveRow } from "./MoveRow";

const PAGE_SIZE = 8;

/** The list in the order the new rules would give it, with why each person moved. Nothing
 * is saved yet. `tried` is the weights this preview was worked out with. */
export function WhatChanges({
  preview,
  saved,
  tried,
  changed,
  waiting,
}: {
  preview: ChoosingPreview;
  saved: Weights;
  tried: Weights;
  changed: boolean;
  waiting: boolean;
}) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const people = [...(preview.people ?? [])].sort((a, b) => a.after - b.after);
  const found = people.filter((person) => matchesWords(query, [person.name]));
  const pages = usePagination(found, PAGE_SIZE, query);
  const out = preview.left_out ?? [];
  const summary = changed
    ? `${movesSummary(people)} Nothing is saved yet.`
    : "Your list as it is now. Move a slider to see who goes up, who goes down and why.";
  return (
    <section className="rounded-card border border-accent-line p-4">
      <h2 className="font-sans-semibold text-ink">What changes</h2>
      <p className="mt-1 text-sm text-ink-muted" role="status">
        {waiting ? "Working out the new order." : summary}
      </p>
      {needsTools(people.length) || query ? (
        <div className="mt-3">
          <ListTools find={{ label: "Find someone", value: query, onChange: setQuery }} />
        </div>
      ) : null}
      {found.length ? (
        <ol className="mt-2 divide-y divide-line" aria-busy={waiting}>
          {pages.pageItems.map((person) => (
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
        <p className="mt-3 text-sm text-ink-muted">
          {query ? "Nobody on your list has that name." : "Nobody would be on your list."}
        </p>
      )}
      <Pagination
        page={pages.page}
        pageCount={pages.pageCount}
        total={pages.total}
        pageSize={pages.pageSize}
        onChange={pages.setPage}
      />
      {out.length ? (
        <p className="mt-3 border-t border-line pt-3 text-sm text-ink-muted">
          Left out because of their job title: {out.map((person) => person.name).join(", ")}
        </p>
      ) : null}
    </section>
  );
}
