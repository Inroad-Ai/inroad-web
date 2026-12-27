import type { components } from "@/lib/api-client/schema";
import { safeHref } from "@/lib/safe-href";

/** Whether a goal's research is still going, so the page keeps asking for its steps. */
export function researchIsBusy(status: string | undefined): boolean {
  return status === "pending" || status === "running";
}

type Finding = components["schemas"]["FindingOut"];

export interface ShownFinding {
  name: string;
  detail: string;
  href: string;
  source: string;
}

/** What research found, ready to list: what it is, why it matters and the page it is from. */
export function shownFindings(findings: Finding[] | undefined): ShownFinding[] {
  return (findings ?? []).flatMap((f) => {
    const href = safeHref(f.url);
    if (!href) return [];
    return [
      {
        name: [f.name, f.title, f.org].filter(Boolean).join(", "),
        detail: f.why || f.quote,
        href,
        source: new URL(href).hostname.replace(/^www\./, ""),
      },
    ];
  });
}

/** The next step towards someone found for a goal. Their address is looked up on the same
 * screen. A company gives null. */
export function waysToReach(item: {
  person_id?: string | null;
  has_email: boolean;
}): { href: string; label: string } | null {
  if (!item.person_id) return null;
  return {
    href: `/messages/new?person=${item.person_id}`,
    label: item.has_email ? "Write a message" : "Find their email",
  };
}
