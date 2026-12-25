import { z } from "zod";

import { perPipeline } from "./per-pipeline";
import type { PipelineKey } from "./types";
import { changeWork, log } from "./work";

export const NOTE_KINDS = ["answers", "fits", "rest", "weekend"] as const;
export type NoteKind = (typeof NOTE_KINDS)[number];

const choicesSchema = z.object({
  answers: z.boolean(),
  fits: z.boolean(),
  rest: z.boolean(),
  weekend: z.boolean(),
});
export type NoteChoices = z.infer<typeof choicesSchema>;

export const noteChoices = perPipeline<NoteChoices>("notices", choicesSchema, () => ({
  answers: true,
  fits: true,
  rest: true,
  weekend: false,
}));

const FITS: Record<PipelineKey, string> = {
  find: "A new company fits well",
  job: "A job closes in 3 days",
  meet: "A call is tomorrow",
  map: "A price changes",
};

export const noteKinds = (
  pipeline: PipelineKey,
): { kind: NoteKind; title: string; on: string; off: string }[] => [
  {
    kind: "answers",
    title: "Someone answers",
    on: "Right away, also by email",
    off: "Off. You find it here yourself",
  },
  { kind: "fits", title: FITS[pipeline], on: "Here only", off: "Off" },
  { kind: "rest", title: "Everything else", on: "Once a day, at 08:15", off: "Off" },
  {
    kind: "weekend",
    title: "At the weekend",
    on: "Also on Saturday and Sunday",
    off: "Nothing until Monday",
  },
];

/** Turns one kind of notification on or off and writes it down in History. */
export function setNoteChoice(pipeline: PipelineKey, kind: NoteKind, on: boolean): () => void {
  const entry = noteKinds(pipeline).find((option) => option.kind === kind);
  const undoChoice = noteChoices.change(pipeline, (current) => ({ ...current, [kind]: on }));
  const undoLog = changeWork(pipeline, (work) =>
    log(
      work,
      `You turned ${on ? "on" : "off"} the notice: ${entry?.title ?? kind}`,
      (on ? entry?.on : entry?.off) ?? "",
    ),
  );
  return () => {
    undoLog();
    undoChoice();
  };
}

const LAST_WEEK: Record<NoteKind, { emails: number; notices: number }> = {
  answers: { emails: 2, notices: 3 },
  fits: { emails: 0, notices: 3 },
  rest: { emails: 1, notices: 3 },
  weekend: { emails: 0, notices: 2 },
};

/** What last week would have looked like with these choices. */
export function lastWeek(choices: NoteChoices): { emails: number; notices: number } {
  return NOTE_KINDS.filter((kind) => choices[kind]).reduce(
    (sum, kind) => ({
      emails: sum.emails + LAST_WEEK[kind].emails,
      notices: sum.notices + LAST_WEEK[kind].notices,
    }),
    { emails: 0, notices: 0 },
  );
}

/** Which choice each line of "What reaches you next" belongs to. */
export const NEXT_KINDS: Record<PipelineKey, NoteKind[]> = {
  find: ["rest", "fits", "rest"],
  job: ["fits", "rest", "rest"],
  meet: ["rest", "fits", "rest"],
  map: ["rest", "fits", "rest"],
};

/** The automatic task behind a reminder that can be stopped from here. */
export const NEXT_AUTO: Partial<Record<PipelineKey, string>> = {
  find: "Remind Tomas if nothing comes",
  map: "Remind Dr Lin Wei",
};
