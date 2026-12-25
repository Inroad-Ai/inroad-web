import type { LetterLine } from "./setup-letters";
import type { Rewrite } from "./setup-rewrite";
import type { Letter } from "./setup-run";

/** Puts every wish we understood in the letter, and says in short words what changed. */
export function applyWishes(
  letter: Letter,
  lines: LetterLine[],
  wishes: Rewrite[],
): { part: Partial<Letter>; said: string[] } {
  let next = letter;
  const said: string[] = [];
  for (const wish of wishes) {
    if (wish.kind === "tone" && (wish.tone !== next.tone || next.edited !== null)) {
      next = { ...next, tone: wish.tone, edited: null };
      said.push(wish.tone ? `Made it ${wish.tone.toLowerCase()}.` : "Back to how it was.");
    }
    if (wish.kind === "subject" && wish.subject !== next.subject) {
      next = { ...next, subject: wish.subject };
      said.push("Changed the subject.");
    }
    if (wish.kind === "add") {
      const { line } = wish;
      if (next.added.includes(line) || lines.some((entry) => entry.text === line)) continue;
      const asks = line.endsWith("?");
      const kept = asks ? next.added.filter((entry) => !entry.endsWith("?")) : next.added;
      next = { ...next, added: [...kept, line] };
      said.push(asks ? "It ends with your question now." : "Added one line.");
    }
    if (wish.kind === "remove") {
      const { lines: gone } = wish;
      const stays = (entry: string) => !gone.includes(entry.trim());
      next = {
        ...next,
        edited: next.edited?.split(/\n+/).filter(stays).join("\n\n") ?? null,
        removed: [...next.removed, ...gone],
        added: next.added.filter(stays),
      };
      said.push(gone.length === 1 ? "Took out one line." : `Took out ${gone.length} lines.`);
    }
  }
  const { tone, added, removed, subject, edited } = next;
  return { part: { tone, added, removed, subject, edited }, said };
}
