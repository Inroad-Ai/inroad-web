import { INFO } from "./data";
import { nextRow, openRow } from "./setup-finish";
import { rowDraft, rowFacts } from "./setup-letters";
import { TRAITS } from "./setup-rows";
import { patchRun, resultRows, runs } from "./setup-run";
import { leaveOut, messageId } from "./setup-send";
import type { PipelineKey } from "./types";
import { showToast } from "./ui-store";

const cell = (pipeline: PipelineKey, row: number, column: number) =>
  INFO[pipeline].rows[row]?.[column] ?? "";
const never = () => false;

interface Reason {
  text: string;
  /** Other results that the same reason speaks against. */
  alsoOut: (row: number, other: number) => boolean;
}

export const REASONS: Record<PipelineKey, Reason[]> = {
  find: [
    {
      text: "Wrong kind of company",
      alsoOut: (row, other) => {
        const group = TRAITS.find[row]?.groups[0] ?? 0;
        return group > 0 && TRAITS.find[other]?.groups[0] === group;
      },
    },
    { text: "Wrong person to write to", alsoOut: never },
    { text: "They already know us", alsoOut: never },
    { text: "The reason is weak", alsoOut: (_, other) => cell("find", other, 2) === "Partial" },
  ],
  job: [
    { text: "Not the work I want", alsoOut: never },
    {
      text: "Too far away",
      alsoOut: (row, other) => TRAITS.job[other]?.city === TRAITS.job[row]?.city,
    },
    {
      text: "They ask for more than I have",
      alsoOut: (_, other) => cell("job", other, 3) !== "Nothing",
    },
    { text: "The pay is too low", alsoOut: never },
  ],
  meet: [
    { text: "We have nothing in common", alsoOut: never },
    { text: "I know them already", alsoOut: never },
    { text: "I cannot help them", alsoOut: never },
    { text: "Not this year", alsoOut: never },
  ],
  map: [
    {
      text: "Not part of this market",
      alsoOut: (row, other) => cell("map", other, 1) === cell("map", row, 1),
    },
    { text: "I have this answer already", alsoOut: never },
    { text: "Wrong person to ask", alsoOut: never },
    { text: "Ask someone closer to patients", alsoOut: never },
  ],
};

/** The other results that go when a person gives this reason. */
export function othersLikeIt(pipeline: PipelineKey, row: number, reason: Reason): number[] {
  return resultRows(pipeline, runs.of(pipeline).get()).filter(
    (other) => other !== row && reason.alsoOut(row, other),
  );
}

/** Takes a result out, with the ones like it, and opens the next. Returns false when none is left. */
export function takeOut(pipeline: PipelineKey, row: number, reason?: Reason): boolean {
  const run = runs.of(pipeline).get();
  const gone = [row, ...(reason ? othersLikeIt(pipeline, row, reason) : [])];
  const rest = {
    ...run,
    out: [...run.out, ...gone],
    kept: run.kept.filter((k) => !gone.includes(k)),
  };
  const next = nextRow(pipeline, rest, row);
  const undoRows = gone.map((entry) =>
    leaveOut(
      pipeline,
      entry,
      messageId(pipeline, entry, rowDraft(pipeline, entry, "x")),
      reason?.text ?? "",
    ),
  );
  const undoRun = patchRun(pipeline, {
    out: rest.out,
    kept: rest.kept,
    ...(next === null || openRow(pipeline, run) !== row ? {} : { at: next }),
  });
  const { about } = rowFacts(pipeline, row);
  const more = gone.length - 1;
  showToast(`${about} is left out${more ? `, and ${more} more like it` : ""}`, () => {
    undoRun();
    undoRows.reverse().forEach((undo) => undo());
  });
  return resultRows(pipeline, rest).length > 0;
}
