export interface Hit {
  text: string;
  hit: boolean;
}

export const searchWords = (typed: string) => typed.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** "schools" also finds "school". */
const forms = (word: string) =>
  word.length > 3 && word.endsWith("s") ? [word, word.slice(0, -1)] : [word];

function place(text: string, word: string): { at: number; long: number; start: boolean } | null {
  const low = text.toLowerCase();
  for (const form of forms(word)) {
    let first = -1;
    for (let at = low.indexOf(form); at >= 0; at = low.indexOf(form, at + 1)) {
      if (at === 0 || !/[\p{L}\p{N}]/u.test(low[at - 1] ?? ""))
        return { at, long: form.length, start: true };
      if (first < 0) first = at;
    }
    if (first >= 0) return { at: first, long: form.length, start: false };
  }
  return null;
}

/** How well a row fits the typed words. 0 means one of the words is not in it. */
export function rank(typed: string, title: string, body: string): number {
  const words = searchWords(typed);
  let total = 0;
  for (const word of words) {
    const inTitle = place(title, word);
    const inBody = place(body, word);
    const points = inTitle
      ? inTitle.at === 0
        ? 100
        : inTitle.start
          ? 80
          : 50
      : inBody
        ? inBody.start
          ? 40
          : 20
        : 0;
    if (!points) return 0;
    total += points;
  }
  return total;
}

/** Cuts a text into parts, so the typed words can be marked without any HTML. */
export function markHits(text: string, typed: string): Hit[] {
  const spots = searchWords(typed)
    .flatMap((word) => {
      const found: { from: number; to: number }[] = [];
      const low = text.toLowerCase();
      for (const form of forms(word)) {
        for (let at = low.indexOf(form); at >= 0; at = low.indexOf(form, at + form.length))
          found.push({ from: at, to: at + form.length });
        if (found.length) break;
      }
      return found;
    })
    .sort((a, b) => a.from - b.from);
  const parts: Hit[] = [];
  let done = 0;
  for (const { from, to } of spots) {
    if (from < done) continue;
    if (from > done) parts.push({ text: text.slice(done, from), hit: false });
    parts.push({ text: text.slice(from, to), hit: true });
    done = to;
  }
  if (done < text.length) parts.push({ text: text.slice(done), hit: false });
  return parts;
}

/** The words around the first hit, with dots where the text goes on. */
export function around(text: string, typed: string, long = 46): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= long) return flat;
  const spot = searchWords(typed)
    .map((word) => place(flat, word))
    .find((found) => found);
  let from = Math.max(0, (spot?.at ?? 0) - Math.floor(long / 3));
  while (from > 0 && flat[from - 1] !== " ") from -= 1;
  let to = Math.min(flat.length, from + long);
  while (to < flat.length && flat[to] !== " ") to += 1;
  return `${from > 0 ? "..." : ""}${flat.slice(from, to).replace(/[.,;:]$/, "")}${to < flat.length ? "..." : ""}`;
}
