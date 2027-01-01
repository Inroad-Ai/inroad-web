/** The shape `ListTools` takes. Written here because lib never imports from components. */
export interface ListFilter {
  id: string;
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}

/** The value of a filter that takes nothing away. */
export const ANY = "all";

/** Whether every word typed is somewhere in the texts, in any order. */
export function matches(query: string, ...texts: (string | null | undefined)[]): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = texts.filter(Boolean).join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
}

/** A filter with only the values the list has. Null when there is nothing to choose between.
 * The one that is on always stays, so a link to it can be undone. */
export function valueFilter(filter: {
  id: string;
  label: string;
  /** Names the choice that shows everything: "All people". */
  all: string;
  value: string;
  /** In the order to show them, each with how many of the list it holds. */
  choices: readonly { id: string; label: string; count: number }[];
  onChange: (id: string) => void;
}): ListFilter | null {
  const { id, label, all, value, onChange } = filter;
  const choices = filter.choices.filter((c) => c.count > 0 || c.id === value);
  if (value === ANY && choices.length < 2) return null;
  return {
    id,
    label,
    value,
    onChange,
    options: [
      { id: ANY, label: all },
      ...choices.map((c) => ({ id: c.id, label: `${c.label} (${c.count})` })),
    ],
  };
}

export const shownFilters = (filters: readonly (ListFilter | null)[]): ListFilter[] =>
  filters.filter((filter): filter is ListFilter => filter !== null);

/** "1 company", "1,204 companies". */
export const counted = (count: number, one: string, many: string): string =>
  `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;

/** The day something was saved: "31 Dec 2026". */
export const savedDay = (ms: number): string =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
