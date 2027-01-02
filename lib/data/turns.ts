const turns = new Map<string, number>();

/** Several components on a page may keep the same thing current, each with its own timer. The
 * first to ask gets the turn and reads it again for all; the rest skip this one. */
export function takeTurn(key: string, every: number): boolean {
  const now = Date.now();
  if (now - (turns.get(key) ?? -Infinity) < every / 2) return false;
  turns.set(key, now);
  return true;
}
