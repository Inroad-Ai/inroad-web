import type { NotAFitBody } from "@/lib/api-client/client";

export type NotAFitReason = NotAFitBody["reason"];

/** In the order the founder picks from. `kind` names the companies the search
 * can leave out altogether when the reason is about their kind. */
export const NOT_A_FIT_REASONS: { id: NotAFitReason; label: string; kind?: string }[] = [
  { id: "wrong_kind", label: "Wrong kind of company" },
  { id: "too_big", label: "Too big", kind: "very large companies" },
  { id: "chain", label: "A chain", kind: "chains" },
  { id: "agency", label: "An agency", kind: "agencies" },
  { id: "competitor", label: "A competitor", kind: "competitors" },
  { id: "government", label: "Government", kind: "government bodies" },
  { id: "already_customer", label: "Already a customer" },
  { id: "wrong_place", label: "Not where I sell" },
  { id: "other", label: "Something else" },
];

export function reasonLabel(reason: NotAFitReason): string {
  return NOT_A_FIT_REASONS.find((each) => each.id === reason)?.label ?? "Something else";
}
