import type { PeopleStatus } from "@/lib/types";

export interface AbsenceMessage {
  text: string;
  /** What the pipeline said about it, when it said anything. */
  reason: string | null;
}

const MESSAGE: Record<string, string> = {
  not_collected:
    "People were not collected for this company, so this says nothing about whether it has a team.",
  no_page: "We could not find a team or about page on their site, so nobody was listed.",
  none_listed: "We read their site, but it does not name anyone on the team.",
  failed: "Looking for people failed this time. Research the company again to retry.",
  suppressed: "This company asked not to be listed, so its people are not shown.",
};

/** Only these say why something went wrong or was skipped. For the other
 * states the message already is the explanation, and the API's reason would
 * just restate it. */
const EXPLAINED_BY_REASON = new Set(["failed", "not_collected"]);

/** "timed out" -> "Timed out." */
function asSentence(reason: string): string | null {
  const trimmed = reason.trim();
  if (!trimmed) return null;
  const capitalised = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return /[.!?]$/.test(capitalised) ? capitalised : `${capitalised}.`;
}

/** Why a company shows no people. Each cause reads differently, because each
 * asks for a different next step. With no status, or one that says people
 * were found, the caller's own wording stands. */
export function absenceMessage(
  status: PeopleStatus | null | undefined,
  fallback: string,
): AbsenceMessage {
  const text = status ? MESSAGE[status.state] : undefined;
  if (!status || !text) return { text: fallback, reason: null };
  const reason =
    EXPLAINED_BY_REASON.has(status.state) && status.reason ? asSentence(status.reason) : null;
  return { text, reason };
}
