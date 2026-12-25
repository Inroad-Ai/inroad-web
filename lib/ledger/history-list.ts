import type { HistoryEntry } from "./types";

export const WHO = ["All", "You", "InRoad"] as const;
export type Who = (typeof WHO)[number];

export const KINDS = ["Everything", "Messages", "Lists", "Rules and facts", "Calls"] as const;
export type Kind = (typeof KINDS)[number];

const KIND_WORDS: [Kind, RegExp][] = [
  ["Lists", /^You changed your brief$/],
  [
    "Rules and facts",
    /rule|turned (on|off|reminders)|how we|said no|reason|what we know|told us|forget|guess|wrong|right after|top$|^you changed (your|when we|who|how m)|^you turned|your account|the delete$/i,
  ],
  ["Calls", /call|interview|you met|calendar/i],
  ["Messages", /answered|email|message|note to|question|wrote|sent|reply/i],
];

export const kindOf = (entry: HistoryEntry): Kind =>
  KIND_WORDS.find(([, words]) => words.test(entry.title))?.[0] ?? "Lists";

const IS_TODAY = /^\d\d:/;

export function filterHistory(
  entries: HistoryEntry[],
  who: Who,
  kind: Kind,
  search: string,
): HistoryEntry[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (who !== "All" && (entry.by === "You") !== (who === "You")) return false;
    if (kind !== "Everything" && kindOf(entry) !== kind) return false;
    const text = `${entry.title} ${entry.detail} ${entry.by} ${entry.time}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function groupHistory(entries: HistoryEntry[]): { day: string; entries: HistoryEntry[] }[] {
  const dayOf = (entry: HistoryEntry) =>
    IS_TODAY.test(entry.time)
      ? "Today"
      : entry.time.startsWith("Yesterday")
        ? "Yesterday"
        : "Before";
  return ["Today", "Yesterday", "Before"]
    .map((day) => ({ day, entries: entries.filter((entry) => dayOf(entry) === day) }))
    .filter((group) => group.entries.length > 0);
}

/** What happened, step by step. */
export function stepsOf(entry: HistoryEntry): { title: string; note: string }[] {
  if (entry.by === "You") {
    return [
      { title: "You pressed the button", note: entry.time },
      { title: "We saved it", note: "Same second" },
      { title: entry.detail, note: "" },
    ];
  }
  return [
    { title: "Started", note: entry.time },
    { title: "Read the pages", note: "18 seconds" },
    { title: "Compared with your rules", note: "2 seconds" },
    { title: entry.detail, note: "" },
  ];
}

export const historyAsText = (entries: HistoryEntry[], undone: string[]) =>
  [
    "Day and time\tWhat\tDetails\tWho",
    ...entries.map((entry) =>
      [
        IS_TODAY.test(entry.time) ? `Today ${entry.time}` : entry.time,
        `${entry.title}${undone.includes(entry.id) ? " (taken back)" : ""}`,
        entry.detail,
        entry.by,
      ].join("\t"),
    ),
  ].join("\n");
