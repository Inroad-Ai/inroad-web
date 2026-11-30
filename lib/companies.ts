import type { Company, RolePosting } from "@/lib/types";

export const SESSION_EXPIRED = "Your session expired. Sign in again to see your companies.";

/** Unknown must never collapse into "0 open roles"; they mean different things. */
export function describeHiring(company: Company): { label: string; muted: boolean } {
  if (company.open_roles === null) {
    return { label: "Hiring status unknown", muted: true };
  }
  if (company.open_roles === 0) {
    return { label: "Not currently hiring", muted: true };
  }
  const noun = company.open_roles === 1 ? "role" : "roles";
  return { label: `${company.open_roles} open ${noun}`, muted: false };
}

/** What the user typed ("https://www.acme.com/jobs") as the bare domain the
 * API researches ("acme.com"). */
export function bareDomain(input: string): string {
  const host = input
    .trim()
    .replace(/^[a-z]+:\/\//i, "")
    .split(/[/?#]/)[0];
  return host.replace(/^www\./i, "").toLowerCase() || input;
}

/** What the company's own postings say about visa sponsorship: only what is
 * stated, never a guess. */
export function describeVisa(postings: RolePosting[]): { label: string; stated: boolean } {
  const offered = postings.filter((posting) => posting.visa_sponsorship === "offered").length;
  const notOffered = postings.filter(
    (posting) => posting.visa_sponsorship === "not_offered",
  ).length;
  if (offered > 0) {
    return { label: `Offered in ${offered} of ${postings.length} postings`, stated: true };
  }
  if (notOffered > 0) {
    return { label: `Not offered, per ${notOffered} of ${postings.length} postings`, stated: true };
  }
  return { label: "Not stated in its postings", stated: false };
}

/** A job board's title as a person would write it: no internal requisition code
 * ("[AS340]"), no stray space inside brackets ("( Remote" becomes "(Remote"). */
export function cleanRoleTitle(title: string): string {
  return title
    .replace(/\[[A-Za-z0-9-]{2,}\]/g, "")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s{2,}/g, " ")
    .replace(/[\s,;:-]+$/g, "")
    .trim();
}
