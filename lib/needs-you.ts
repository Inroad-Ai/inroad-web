/** "1 note waits for you.", "2 things need you: 1 note and 1 new opportunity." */
export function needsLine(drafts: number, news: number, one: string): string | null {
  const waiting = `${drafts} ${drafts === 1 ? one : `${one}s`}`;
  const found = `${news} new ${news === 1 ? "opportunity" : "opportunities"}`;
  if (drafts && news) return `${drafts + news} things need you: ${waiting} and ${found}.`;
  if (drafts) return `${waiting} ${drafts === 1 ? "waits" : "wait"} for you.`;
  if (news) return `${found} for you.`;
  return null;
}
