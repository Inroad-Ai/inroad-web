import type { BadgeTone } from "@/components/ui/Badge";

/** What can be said to a person: the status of their evidence and how specific the best of it
 * is (3 a named piece of work, 2 a pointer to one, 1 a generic line). */
export interface EvidenceBadge {
  status: "ready" | "thin" | "needs_context";
  strength?: number | null;
}

export interface Chip {
  label: string;
  tone: BadgeTone;
  /** What it means, for a tooltip. */
  title: string;
}

export function evidenceChip(badge: EvidenceBadge | null | undefined): Chip | null {
  if (!badge) return null;
  if (badge.status === "needs_context") {
    return {
      label: "Needs context",
      tone: "rose",
      title: "Nothing we can truthfully say to them yet. Add what you know first.",
    };
  }
  if (badge.strength === 3) {
    return {
      label: "Strong evidence",
      tone: "success",
      title: "A specific piece of their work we can name.",
    };
  }
  if (badge.status === "ready") {
    return {
      label: "Some evidence",
      tone: "teal",
      title: "Something that points at their work, without showing it.",
    };
  }
  return {
    label: "Thin evidence",
    tone: "warning",
    title: "Only a general line about them. A message would read generic.",
  };
}
