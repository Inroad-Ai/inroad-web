import type { CompanyDetail, RolePosting } from "@/lib/types";
import type { Workplace } from "@/lib/types/company";
import type { Role } from "@/lib/workspace/types";

import { whereLine } from "./row";

type Read = Pick<
  CompanyDetail,
  "match_facts" | "matched_role_title" | "matched_role_url" | "fitting_roles" | "latest_research"
>;

const WORKPLACES: Record<string, Workplace> = {
  remote: "remote",
  hybrid: "hybrid",
  onsite: "onsite",
};

const same = (a: string | null | undefined, b: string | null | undefined) =>
  Boolean(a && b) && a?.trim().toLowerCase() === b?.trim().toLowerCase();

function postingPlace(posting: RolePosting): string | null {
  const stated = (posting.workplace_type ?? "").toLowerCase().replace(/[^a-z]/g, "");
  const workplace = WORKPLACES[stated] ?? (posting.remote ? "remote" : null);
  const place = posting.location?.trim() || null;
  // "Berlin (Remote)" already says how the job is done.
  const said = Boolean(workplace && place?.toLowerCase().includes(workplace));
  return whereLine({ match_facts: { place, workplace: said ? null : workplace } });
}

/** The openings with where each one is. The job this page is about says the same place here as
 * in the header; the others say what their own posting does. */
export function openingsWithPlaces(roles: Role[], detail: Read): Role[] {
  const postings = detail.latest_research?.hiring?.role_postings ?? [];
  return roles.map((role) => {
    const url = detail.fitting_roles?.find((each) => each.key === role.id)?.url ?? null;
    // Openings read off one careers page share its address, so the title has to agree too.
    const matched =
      same(role.title, detail.matched_role_title) &&
      (!url || !detail.matched_role_url || url === detail.matched_role_url);
    const posting = postings.find(
      (each) => same(each.title, role.title) && (!url || each.url === url),
    );
    const where =
      (matched ? whereLine(detail) : null) ?? (posting ? postingPlace(posting) : null) ?? "";
    return { ...role, where };
  });
}
