/** People a search found, as their cards on Home show them: the same facts whether the person
 * is still being checked or already saved. Pure. */

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { fitBand, hostOf, type FitBand, type LivePerson } from "./meet-people-view";

export interface FoundPerson {
  key: string;
  /** Null until the person is saved and can be opened. */
  id: string | null;
  name: string;
  line: string;
  band: FitBand | null;
  checking: boolean;
  /** Why to meet them, in one sentence. */
  why: string | null;
  /** One more thing that speaks for it. */
  reason: string | null;
  /** The page that names them. */
  source: string | null;
}

const OPEN = "Open to talk";

export const nameKey = (person: { name: string }) => person.name.trim().toLowerCase();

export const fromLive = (person: LivePerson): FoundPerson => ({
  key: nameKey(person),
  id: person.id,
  name: person.name,
  line: person.line,
  // Before the full check the score is a first guess, so it is not shown as a result.
  band: person.checked ? fitBand(person.fit) : null,
  checking: !person.checked,
  why: person.checked ? person.shared : null,
  reason: person.openToTalk ? OPEN : null,
  source: person.sourceUrl,
});

export function fromSaved(person: MeetPerson): FoundPerson {
  const shared = person.common_ground?.[0]?.text ?? null;
  const why = person.why?.trim() || shared;
  return {
    key: person.id,
    id: person.id,
    name: person.name,
    line: [[person.title, person.org].filter(Boolean).join(", "), person.place]
      .filter(Boolean)
      .join(" · "),
    band: fitBand(person.fit),
    checking: false,
    why,
    reason: shared !== why && shared ? shared : person.open_to_talk ? OPEN : null,
    source: person.sources?.[0]?.url ?? null,
  };
}

export interface NamingSite {
  host: string;
  url: string;
  /** How many of the people it names. */
  people: number;
}

/** The websites that name these people, the ones that name most first. */
export function sitesNaming(pagesOfEach: string[][]): NamingSite[] {
  const sites = new Map<string, NamingSite>();
  for (const pages of pagesOfEach) {
    const own = new Map(pages.map((url) => [hostOf(url), url]));
    for (const [host, url] of own) {
      const seen = sites.get(host);
      if (seen) seen.people += 1;
      else sites.set(host, { host, url, people: 1 });
    }
  }
  return [...sites.values()].sort((a, b) => b.people - a.people);
}
