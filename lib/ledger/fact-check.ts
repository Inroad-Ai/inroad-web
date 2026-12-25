import { FACT_GROUPS } from "./knows-store";
import type { Knows } from "./knows-store";

const SMALL = new Set(
  "each with your have that this from their about what want like they more than".split(" "),
);

const keyWords = (text: string) =>
  [...new Set(text.toLowerCase().match(/\$?[\p{L}\d]+/gu) ?? [])]
    .filter((word) => (word.length > 3 || /\d/.test(word)) && !SMALL.has(word))
    .map((word) => word.replace(/s$/, ""));

/** The fact behind a line that the person marked as wrong, or an empty text. */
export function wrongFact(line: string, knows: Knows): string {
  const said = keyWords(line);
  const facts = FACT_GROUPS.flatMap(({ key }) => knows[key].filter((fact) => fact.wrong));
  const found = facts.find(({ text }) => {
    const words = keyWords(text.replace(/^[^:]+: /, ""));
    if (words.some((word) => /\d/.test(word) && !said.includes(word))) return false;
    const shared = words.filter((word) => said.includes(word)).length;
    return words.length > 0 && shared >= Math.min(2, words.length) && shared / words.length >= 0.6;
  });
  return found?.text ?? "";
}
