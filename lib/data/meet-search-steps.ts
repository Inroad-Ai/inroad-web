/** The parts of a running Meet people search, worked out from what has really arrived. Pure. */

import type { LoaderStepState } from "@/components/ui/StepMark";
import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";

import { usableEmail } from "./email-rule";
import { livePeople, stepAt } from "./meet-people-view";

export type MeetPartId = "people" | "emails" | "pages";

export interface MeetPart {
  id: MeetPartId;
  label: string;
  state: LoaderStepState;
  /** How many so far; null when nothing is counted. */
  count: number | null;
}

// Where the search is, in the order of STEP_LABELS.
const SEARCHING = 1;
const CHECKING = 3;
const EMAILS = 4;
const SAVING = 5;

/** The most pages any step has counted, since the run's own total is written at the end. */
export function pagesRead(run: MeetPeopleRun | null): number {
  const counted = (run?.progress ?? []).map((step) => step.counts?.pages_read ?? 0);
  return Math.max(run?.counts?.pages_read ?? 0, ...counted);
}

/** `run` is null while the first search is being started. */
export function searchParts(run: MeetPeopleRun | null): MeetPart[] {
  const at = run ? stepAt(run) : 0;
  const people = livePeople(run);
  const during = (from: number, until: number): LoaderStepState =>
    at >= until ? "done" : at >= from ? "running" : "pending";
  return [
    { id: "people", label: "People", state: during(0, EMAILS), count: people.length || null },
    { id: "emails", label: "Email addresses", state: during(EMAILS, SAVING), count: null },
    {
      id: "pages",
      label: "Pages read",
      state: during(SEARCHING, CHECKING),
      count: pagesRead(run) || null,
    },
  ];
}

/** The same parts once the search has ended, from the people it left. An older search did not
 * count its pages, which is not the same as reading none. */
export function foundParts(run: MeetPeopleRun | null, people: MeetPerson[]): MeetPart[] {
  return [
    { id: "people", label: "People", state: "done", count: people.length },
    {
      id: "emails",
      label: "Email addresses",
      state: "done",
      count: people.filter(usableEmail).length,
    },
    { id: "pages", label: "Pages read", state: "done", count: pagesRead(run) || null },
  ];
}
