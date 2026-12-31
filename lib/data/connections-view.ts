/** What the "How you are connected" page shows, worked out from the API's
 * groups: who is drawn, who waits behind "and N more", and the counts. */

import type { Connections } from "@/lib/api-client/meet-people";

import type { LayoutGroup, Reached } from "./connections-layout";
import { matchesWords } from "./list-search";

export const MOST_DRAWN = 14;

export type SharedPerson = Connections["groups"][number]["people"][number] & {
  group: string;
  groupLabel: string;
};

/** Everyone with something in common, once, with their first group. Best
 * ranked first; people the rank list does not name keep the API's order. */
export function sharedPeople(connections: Connections, ranked: string[]): SharedPerson[] {
  const seen = new Map<string, SharedPerson>();
  for (const group of connections.groups) {
    for (const person of group.people) {
      if (seen.has(person.person_id)) continue;
      seen.set(person.person_id, { ...person, group: group.kind, groupLabel: group.label });
    }
  }
  const at = new Map(ranked.map((id, i) => [id, i]));
  const place = (person: SharedPerson) => at.get(person.person_id) ?? ranked.length;
  return [...seen.values()].sort((a, b) => place(a) - place(b));
}

export interface Drawing {
  groups: LayoutGroup[];
  /** Nothing in common, drawn off the person who is on the same page. */
  reached: Reached[];
  hidden: SharedPerson[];
}

export const MET = { kind: "met", label: "You met" };

/** People with nothing in common who are still part of a path: who she met
 * gets a "You met" pill, and who they lead to hangs off them. The chosen
 * person's path comes first. */
function throughPaths(
  connections: Connections,
  shared: Set<string>,
  chosen: string | null,
  most: number,
): { met: string[]; reached: Reached[] } {
  const paths = [...connections.paths].sort(
    (a, b) => Number(b.to_person_id === chosen) - Number(a.to_person_id === chosen),
  );
  const vias = new Set(paths.map((p) => p.via_person_id));
  const met: string[] = [];
  const reached: Reached[] = [];
  for (const { via_person_id: via, to_person_id: to } of paths) {
    const newVia = !shared.has(via) && !met.includes(via);
    const newTo = !shared.has(to) && !vias.has(to) && !reached.some((r) => r.id === to);
    if (met.length + reached.length + Number(newVia) + Number(newTo) > most) continue;
    if (newVia) met.push(via);
    if (newTo) reached.push({ id: to, via });
  }
  return { met, reached };
}

/** At most `most` people: those on a path, then the best ranked. The chosen
 * person is drawn even when ranked lower. */
export function drawingOf(
  connections: Connections,
  people: SharedPerson[],
  chosen: string | null,
  most = MOST_DRAWN,
): Drawing {
  const shared = new Set(people.map((p) => p.person_id));
  const { met, reached } = throughPaths(connections, shared, chosen, most);
  const keep = new Set([
    chosen,
    ...reached.map((r) => r.via),
    ...connections.paths.filter((p) => p.to_person_id === chosen).map((p) => p.via_person_id),
  ]);
  const room = most - met.length - reached.length;
  const kept = people.filter((p) => keep.has(p.person_id)).slice(0, room);
  const others = people.filter((p) => !kept.includes(p)).slice(0, room - kept.length);
  const drawn = people.filter((p) => kept.includes(p) || others.includes(p));
  const groups = connections.groups
    .map((group) => ({
      kind: group.kind,
      label: group.label,
      people: drawn.filter((p) => p.group === group.kind).map((p) => p.person_id),
    }))
    .filter((group) => group.people.length);
  if (met.length) groups.push({ ...MET, people: met });
  return { groups, reached, hidden: people.filter((p) => !drawn.includes(p)) };
}

/** Everyone in the drawing. */
export const drawnIds = (drawing: Drawing): string[] => [
  ...drawing.groups.flatMap((group) => group.people),
  ...drawing.reached.map((r) => r.id),
];

export const countOfPeople = (n: number): string => `${n} ${n === 1 ? "person" : "people"}`;

/** How many people share each kind of thing, the most common first. */
export function inCommon(connections: Connections): { label: string; count: number }[] {
  return connections.groups
    .map((group) => ({
      label: group.label,
      count: new Set(group.people.map((p) => p.person_id)).size,
    }))
    .filter((row) => row.count)
    .sort((a, b) => b.count - a.count);
}

export const firstNameOf = (name: string): string => name.trim().split(/\s+/)[0] || name;

/** The words she can send to someone she met, to ask for an introduction. */
export function askText(via: string, to: string): string {
  return [
    `Hi ${firstNameOf(via)},`,
    `I saw that you and ${to} are both on the same event page. If you know them, would you introduce us? No problem if not.`,
    "Thank you",
  ].join("\n\n");
}

export const NOTHING_SHARED = "none";

export interface ConnectionRow {
  id: string;
  name: string;
  line: string;
  /** Every kind of thing they share, or only NOTHING_SHARED. */
  groups: string[];
  role: string;
}

const roleOf = (person: { title?: string | null; org?: string | null }): string =>
  [person.title, person.org].filter(Boolean).join(", ");

/** Everyone for the list under the drawing: the ones who share something, then the rest. */
export function connectionRows(connections: Connections, shared: SharedPerson[]): ConnectionRow[] {
  const kinds = (id: string) =>
    connections.groups
      .filter((group) => group.people.some((person) => person.person_id === id))
      .map((group) => group.kind);
  return [
    ...shared.map((person) => ({
      id: person.person_id,
      name: person.name,
      line: person.text,
      groups: kinds(person.person_id),
      role: roleOf(person),
    })),
    ...connections.none.map((person) => ({
      id: person.person_id,
      name: person.name,
      line: roleOf(person),
      groups: [NOTHING_SHARED],
      role: roleOf(person),
    })),
  ];
}

export const filterConnections = (
  rows: ConnectionRow[],
  { query, group }: { query: string; group: string },
): ConnectionRow[] =>
  rows.filter(
    (row) =>
      (!group || row.groups.includes(group)) && matchesWords(query, [row.name, row.line, row.role]),
  );
