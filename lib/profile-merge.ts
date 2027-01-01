/** A save made elsewhere (Ask IntroLee, Found for you) has to show in the open form
 * without throwing away what the person is still typing. A three-way merge: what was
 * loaded, what is in the form now, and what the server says now. */

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** What makes two list entries the same project, job, school or skill. */
function identity(item: unknown): string {
  if (typeof item === "string") return item.trim().toLowerCase();
  const entry = item as Record<string, unknown>;
  const named = ["name", "company", "title", "institution", "degree"]
    .map((key) => entry[key])
    .filter((value): value is string => typeof value === "string" && value.trim() !== "")
    .join("|")
    .toLowerCase();
  return named || JSON.stringify(item);
}

function mergeList(before: unknown[], typed: unknown[], after: unknown[]): unknown[] {
  const loaded = new Map(before.map((item) => [identity(item), item]));
  const server = new Map(after.map((item) => [identity(item), item]));
  const kept = typed.flatMap((item) => {
    const key = identity(item);
    const untouched = same(loaded.get(key), item);
    if (!untouched) return [item];
    const latest = server.get(key);
    return latest === undefined ? [] : [latest];
  });
  const held = new Set(typed.map(identity));
  const added = after.filter((item) => !loaded.has(identity(item)) && !held.has(identity(item)));
  return [...kept, ...added];
}

export function mergeForm<T extends object>(before: T, typed: T, after: T): T {
  const merged = { ...after };
  for (const key of Object.keys(after) as (keyof T)[]) {
    if (same(typed[key], before[key])) continue;
    const [was, now, latest] = [before[key], typed[key], after[key]];
    merged[key] =
      Array.isArray(was) && Array.isArray(now) && Array.isArray(latest)
        ? (mergeList(was, now, latest) as T[keyof T])
        : now;
  }
  return merged;
}
