import type { Person, PersonOutcome } from "@/lib/types";

export const OUTCOME_LABEL: Record<PersonOutcome, string> = {
  bounced: "Bounced",
  wrong_person: "Wrong person",
  no_reply: "No reply",
};

/** What marking it does, said before the user clicks. */
export const OUTCOME_EFFECT: Record<PersonOutcome, string> = {
  bounced: "Their email will not be picked again.",
  wrong_person: "We will pick someone else for this company.",
  no_reply: "Just a note for you.",
};

export const OUTCOME_UNDO_SECONDS = 10;

/** Matches the week after which a contacted company counts as quiet. */
const QUIET_AFTER_DAYS = 7;

export function outcomeLabel(outcome: PersonOutcome | null | undefined): string | null {
  return outcome ? OUTCOME_LABEL[outcome] : null;
}

/** "Marked Ada as Bounced." / "Cleared the outcome for Ada." */
export function outcomeUndoMessage(name: string, outcome: PersonOutcome | null): string {
  return outcome
    ? `Marked ${name} as ${OUTCOME_LABEL[outcome]}.`
    : `Cleared the outcome for ${name}.`;
}

/** Contacted a week or more ago with no outcome yet: worth suggesting
 * "No reply". Replying moves the stage on, so only "contacted" counts. */
export function suggestNoReply(
  person: Pick<Person, "stage" | "outcome" | "contacted_at" | "updated_at">,
  now: Date = new Date(),
): boolean {
  if (person.stage !== "contacted" || person.outcome) return false;
  const since = Date.parse(person.contacted_at ?? person.updated_at);
  if (Number.isNaN(since)) return false;
  return (now.getTime() - since) / 86_400_000 >= QUIET_AFTER_DAYS;
}
