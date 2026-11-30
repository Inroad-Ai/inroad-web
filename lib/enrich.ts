import { ApiError } from "@/lib/api-client/client";
import type { Person } from "@/lib/types";

export interface EnrichMessage {
  text: string;
  isError: boolean;
}

const LIMIT_REACHED = "Monthly lookup limit reached. It resets at the start of next month.";

/** A failed lookup, in words the user can act on. */
export function enrichErrorMessage(
  err: unknown,
  fallback = "Could not reach any connected provider.",
): string {
  if (err instanceof ApiError) {
    if (err.code === "enrichment_cap_reached") return LIMIT_REACHED;
    if (err.code === "no_enrichment_provider_connected") {
      return "Connect an enrichment connector on the Integrations page first.";
    }
  }
  return err instanceof Error ? err.message : fallback;
}

/** What a lookup changed. No new email is reported as "no email found",
 * even when a LinkedIn profile turned up. */
export function enrichResultMessage(
  before: Pick<Person, "email" | "linkedin_url">,
  after: Pick<Person, "email" | "linkedin_url">,
  providerLabel: string | null,
): EnrichMessage {
  const via = providerLabel ? ` via ${providerLabel}` : "";
  const foundEmail = !before.email && Boolean(after.email);
  const foundLinkedIn = !before.linkedin_url && Boolean(after.linkedin_url);
  if (foundEmail) return { text: `Found an email${via}.`, isError: false };
  if (before.email) {
    return {
      text: foundLinkedIn
        ? `Found a LinkedIn profile${via}.`
        : "No connected provider had anything new for this person.",
      isError: false,
    };
  }
  return {
    text: foundLinkedIn
      ? `Found a LinkedIn profile${via}, but no email found for this person.`
      : "No email found for this person.",
    isError: false,
  };
}
