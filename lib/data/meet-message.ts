/** Which facts a message uses, matched on exact words only. */

const NOTHING = new Set([
  "",
  "not stated",
  "not specified",
  "not available",
  "not found",
  "unknown",
  "none",
  "no data",
  "n/a",
  "null",
]);

const flat = (text: string) => text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();

const words = (text: string) => flat(text).replace(/^[\s"“”'.,;:!?()-]+|[\s"“”'.,;:!?()-]+$/g, "");

/** A value that means nothing was found, never shown as a fact or a quote. */
export const isNothing = (text: string): boolean => NOTHING.has(words(text));

const MIN_WHOLE = 4;
const MIN_QUOTED = 3;
const count = (text: string) => text.split(" ").filter(Boolean).length;

/** Whether `text` holds `part` starting and ending on whole words. */
function holds(text: string, part: string): boolean {
  for (let at = text.indexOf(part); at >= 0; at = text.indexOf(part, at + 1)) {
    const before = text[at - 1] ?? " ";
    const after = text[at + part.length] ?? " ";
    if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) return true;
  }
  return false;
}

/** True when the line holds the whole fact, or quotes some of its words. */
export function usesFact(line: string, fact: string): boolean {
  if (isNothing(fact)) return false;
  const text = flat(line);
  const whole = words(fact);
  if (count(whole) >= MIN_WHOLE && holds(text, whole)) return true;
  const quoted = text.match(/["“][^"“”]+["”]/g) ?? [];
  return quoted.some((quote) => {
    const part = words(quote);
    return count(part) >= MIN_QUOTED && holds(flat(fact), part);
  });
}

/** The message as its lines, blank ones dropped. */
export const linesOf = (body: string): string[] =>
  body
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

export interface Proof {
  id: string;
  text: string;
}

/** For each line, the ids of the proofs it uses. */
export const marksFor = (lines: string[], proofs: Proof[]): string[][] =>
  lines.map((line) => proofs.filter((p) => usesFact(line, p.text)).map((p) => p.id));
