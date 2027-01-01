/** A longer name would push a page's main button past its heading. */
const LONGEST = 24;

/** What the main button says about the best result: its name, or `instead` when the name is too
 * long for a button. */
export function openLabel(name: string, instead: string, say = (short: string) => short): string {
  const short = name.trim();
  return `Open ${short && short.length <= LONGEST ? say(short) : instead}`;
}
