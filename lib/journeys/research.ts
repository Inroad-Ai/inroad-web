import type { LoaderStep } from "@/components/ui/PipelineLoader";
import type { components } from "@/lib/api-client/schema";
import { safeHref } from "@/lib/safe-href";

/** Whether a goal's research is still going, so the page keeps asking for its steps. */
export function researchIsBusy(status: string | undefined): boolean {
  return status === "pending" || status === "running";
}

/** A run's steps as they really stand. Agents adds a step only when it begins, so between
 * two of them all look done; and a run that dies leaves its last step open. */
export function researchSteps(steps: LoaderStep[], busy: boolean): LoaderStep[] {
  if (!busy) return steps.map((s) => (s.state === "running" ? { ...s, state: "failed" } : s));
  if (!steps.length || steps.some((s) => s.state === "running" || s.state === "pending")) {
    return steps;
  }
  return [...steps, { key: "next", label: "Deciding what to look at next", state: "running" }];
}

type Finding = components["schemas"]["FindingOut"];

export type FindingKind = "person" | "company" | "other";

export interface ShownFinding {
  /** The same thing from the same page keeps its id between runs. */
  id: string;
  kind: FindingKind;
  name: string;
  /** What a person does and where, or "". */
  role: string;
  /** Why it matters, or the words on the page when there is no reason. */
  detail: string;
  /** The words on the page, when `detail` is not already them. */
  quote: string | null;
  href: string;
  source: string;
  personId: string | null;
  hasEmail: boolean;
}

/** A short key for a finding: it has no id of its own on the server. */
function findingId(name: string, url: string): string {
  let hash = 5381;
  for (const char of `${name.trim().toLowerCase()} ${url}`) {
    hash = (Math.imul(hash, 33) ^ (char.codePointAt(0) ?? 0)) >>> 0;
  }
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60);
  return `${slug}~${hash.toString(36)}`;
}

/** What research found, ready to list: what it is, why it matters and the page it is from. */
export function shownFindings(findings: Finding[] | undefined): ShownFinding[] {
  return (findings ?? []).flatMap((f) => {
    const href = safeHref(f.url);
    if (!href) return [];
    return [
      {
        id: findingId(f.name, href),
        kind: f.kind === "person" || f.kind === "company" ? f.kind : "other",
        name: f.name,
        role: [f.title, f.org].filter(Boolean).join(", "),
        detail: f.why || f.quote,
        quote: f.why ? f.quote : null,
        href,
        source: new URL(href).hostname.replace(/^www\./, ""),
        personId: f.person_id ?? null,
        hasEmail: f.has_email ?? false,
      },
    ];
  });
}

/** `fresh`: it arrived while the person was looking. */
export type SeenFinding = ShownFinding & { fresh: boolean };

/** The list after another read. New ones go on top; what is on screen keeps its place and
 * stays, since a new run starts its own list from nothing. */
export function mergeFindings(
  shown: SeenFinding[],
  read: ShownFinding[],
  watching: boolean,
): SeenFinding[] {
  const latest = new Map(read.map((f) => [f.id, f]));
  const known = new Set(shown.map((f) => f.id));
  const added = [...latest.values()].filter((f) => !known.has(f.id));
  return [
    ...added.map((f) => ({ ...f, fresh: watching })),
    ...shown.map((f) => ({ ...(latest.get(f.id) ?? f), fresh: f.fresh })),
  ];
}

/** What came of a run the person watched end. */
export function runOutcome(status: string | undefined, added: number): string {
  const found = `${added} new ${added === 1 ? "result" : "results"}, at the top of the list.`;
  if (status === "failed") {
    return added
      ? `The research stopped early. It found ${found}`
      : "The research did not finish, and nothing new was found. Try it again in a moment.";
  }
  return added ? `Done. ${found}` : "Done. Nothing new was found this time.";
}

/** What Ask Inroad is asked about a finding. */
export function findingQuestion(f: ShownFinding): string {
  const about = `Tell me more about ${f.name}${f.role ? `, ${f.role}` : ""}.`;
  const then = {
    person: "How could they help with my goal, and what should I say first?",
    company: "How could it help with my goal, and who there should I talk to?",
    other: "How can I use it for my goal, and is there a date I should know?",
  }[f.kind];
  return `${about} ${then} We found this on ${f.href}`;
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
