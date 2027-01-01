import type { MatchSummary } from "@/lib/data/types";
import type { Company } from "@/lib/types";

export interface HomeStep {
  label: string;
  href: string;
}

/** The one thing to do next on Home: notes already written come before a new job. Null when
 * there is nothing yet, since the page then says what to do in its first block. */
export function jobHomeStep(drafts: number, best: Pick<Company, "id"> | null): HomeStep | null {
  if (drafts > 0) {
    return { label: drafts === 1 ? "Read your note" : "Read your notes", href: "/messages" };
  }
  return best ? { label: "Open your best job", href: `/companies/${best.id}` } : null;
}

/** Whether Home belongs to the person's first search: while it runs, and after it until they
 * act on one of its jobs. Null for everyone who had jobs before it, or while that is unknown. */
export function firstSearch({
  match,
  jobs,
  before,
}: {
  match: Pick<MatchSummary, "state"> | null;
  jobs: Pick<Company, "stage">[];
  before: boolean | null;
}): "searching" | "ended" | null {
  if (!match || before !== false) return null;
  if (match.state === "running") return "searching";
  const untouched = jobs.length > 0 && jobs.every((job) => job.stage === "researched");
  return match.state === "done" && untouched ? "ended" : null;
}

export const readyLine = (count: number) =>
  count === 1 ? "One job fits you." : `${count} jobs fit you. Start with the best one.`;
