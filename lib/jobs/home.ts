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
