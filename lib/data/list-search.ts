/** Finding by words, the same way in every list. */

export const wordsOf = (query: string): string[] =>
  query.toLowerCase().split(/\s+/).filter(Boolean);

/** True when every word is somewhere in what is known. No words match everything. */
export function matchesWords(query: string, known: (string | null | undefined)[]): boolean {
  const words = wordsOf(query);
  if (!words.length) return true;
  const text = known.filter(Boolean).join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
}
