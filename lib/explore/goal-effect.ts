import { counted } from "./lists";

/** What the goal's industry changes, in one or two sentences. `name` is the industry once it is
 * open, `words` what the person wrote, and `first` the industry short links open on without one. */
export function goalEffect(goal: { name?: string; words?: string; first?: string }): string {
  if (goal.name) return `These open on ${goal.name}, because it is your industry.`;
  const now = goal.words ? `${goal.words} is not open yet.` : "Your goal names no industry yet.";
  if (!goal.first) return now;
  const until = goal.words ? "Until it is" : "Until it does";
  return `${now} ${until}, Home shows news from the other industries, and People and Learn open on ${goal.first}.`;
}

/** The searches that are still being prepared, without the one the goal already shows. */
export function stillPreparing<
  T extends { ready: boolean; words: string; location: string | null },
>(searches: readonly T[], goalWords?: string): T[] {
  return searches.filter((s) => !s.ready && !isGoalSearch(s, goalWords));
}

/** Whether a search is the goal's own words, asked for everywhere. */
export function isGoalSearch(
  search: { words: string; location: string | null },
  goalWords?: string,
): boolean {
  const plain = (text: string) => text.trim().toLowerCase().split(/\s+/).join(" ");
  return Boolean(goalWords) && !search.location && plain(search.words) === plain(goalWords ?? "");
}

/** Said above the searches on Live work. Nothing is checked until the person presses one. */
export const preparingText = (count: number): string =>
  `${counted(count, "search is", "searches are")} being prepared. Press ${count === 1 ? "it" : "one"} below to see how far it is.`;
