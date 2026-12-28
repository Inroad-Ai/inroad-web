import { fetchPeople } from "@/lib/api-client/client";
import type { Person as ApiPerson, PersonListItem } from "@/lib/types";
import type { Person, PersonKind } from "@/lib/workspace/types";

const PAGE_SIZE = 100;

const KIND: Record<ApiPerson["role_category"], PersonKind> = {
  founder: "Founder",
  co_founder: "Founder",
  executive: "Leader",
  hr: "Hiring",
  recruiter: "Hiring",
  employee: "Team",
};

const RELATION: Partial<Record<ApiPerson["role_category"], NonNullable<Person["relation"]>>> = {
  founder: "Founder",
  co_founder: "Founder",
  executive: "Leader",
  recruiter: "Recruiter",
  hr: "Recruiter",
};

/** An API person row in the notebook's shape. A bounced address is dropped: it is never offered again. */
export function personFromRow(row: ApiPerson, companyName?: string): Person {
  const status = row.email_status ?? "unknown";
  return {
    id: row.id,
    name: row.name,
    headline: row.title ?? "",
    kind: KIND[row.role_category],
    companyId: row.company_id,
    companyName,
    why: row.contact_reason
      ? [
          {
            text: row.contact_reason,
            source: "inferred",
            ...(row.source_url ? { sourceUrl: row.source_url } : {}),
          },
        ]
      : [],
    talksAbout: [],
    warmPaths: [],
    ...(row.linkedin_url ? { profileUrl: row.linkedin_url } : {}),
    ...(row.email && status !== "bounced"
      ? {
          email: {
            address: row.email,
            status,
            provider: row.email_provider ?? null,
            checkedAt: row.email_checked_at ?? null,
          },
        }
      : {}),
    relation: RELATION[row.role_category],
    ...(row.contact_rank != null ? { contactRank: row.contact_rank } : {}),
  };
}

export async function loadPeople(token: string, signal: AbortSignal): Promise<Person[]> {
  const page = await fetchPeople({ pageSize: PAGE_SIZE }, token, signal);
  return page.items.map((item: PersonListItem) => personFromRow(item, item.company_domain));
}
