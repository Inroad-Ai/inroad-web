import { z } from "zod";

import { briefSchema } from "./brief-shape";
import type { Brief, BriefNote } from "./brief-shape";
import { createStore } from "./create-store";

/** The brief before and after each change, by the id of its line in History. */
export const briefSteps = createStore<Record<string, { before: Brief; after: Brief }>>(
  {},
  {
    key: "brief-steps",
    schema: z.record(z.string(), z.object({ before: briefSchema, after: briefSchema })),
  },
);

const TEXTS: [keyof Brief, string, string, string][] = [
  [
    "risk",
    "Wrote what could go wrong",
    "Took out what could go wrong",
    "Changed what could go wrong",
  ],
  ["next", "Wrote what we do next", "Took out what we do next", "Changed what we do next"],
  ["quote", "Put the quote in", "Took the quote out", "Changed the quote"],
  ["forManager", "Starts with the short answer now", "Took the short answer out", ""],
  ["chart", "Added a chart", "Took the chart out", ""],
  ["shared", "Turned the link on", "Turned the link off", ""],
  ["title", "", "Took the title out", "Changed the title"],
  ["shorter", "Made it shorter", "Put the longer text back", ""],
  ["text", "", "Took the answer out", "Changed the answer"],
];

const missingIn = (notes: BriefNote[], others: BriefNote[]) =>
  notes.filter((note) => !others.some((other) => other.id === note.id));

/** What a change did, in one short line. */
export function partSaid(before: Brief, after: Brief): string {
  const [added] = missingIn(after.notes, before.notes);
  if (added) return `Added: ${added.text}`;
  const [gone] = missingIn(before.notes, after.notes);
  if (gone) return `Took out: ${gone.text}`;
  const found = TEXTS.find(([key]) => before[key] !== after[key]);
  if (!found) return "Nothing is different";
  const [key, on, off, other] = found;
  if (!after[key]) return off;
  return before[key] && other ? other : on || other;
}

const put = <Key extends keyof Brief>(brief: Brief, from: Brief, key: Key): Brief => ({
  ...brief,
  [key]: from[key],
});

/** Takes one change back, or does it again. What was changed since then stays. */
export function turnBrief(now: Brief, from: Brief, to: Brief): Brief {
  const gone = missingIn(from.notes, to.notes);
  const back = missingIn(missingIn(to.notes, from.notes), now.notes);
  return TEXTS.reduce((brief, [key]) => (from[key] === to[key] ? brief : put(brief, to, key)), {
    ...now,
    notes: [...missingIn(now.notes, gone), ...back],
  });
}
