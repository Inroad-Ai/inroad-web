import { fetchPeople } from "@/lib/api-client/client";
import type { Person as ApiPerson, PersonListItem } from "@/lib/types";
import type { Person, PersonKind } from "@/lib/workspace/types";

const PAGE_SIZE = 100;
const DAY_MS = 86_400_000;

const KIND: Record<ApiPerson["role_category"], PersonKind> = {
  founder: "Founder",
  co_founder: "Founder",
  executive: "Peer",
  hr: "Hiring",
  recruiter: "Hiring",
  employee: "Peer",
};

const RELATION: Partial<Record<ApiPerson["role_category"], NonNullable<Person["relation"]>>> = {
  founder: "Founder",
  co_founder: "Founder",
  recruiter: "Recruiter",
  hr: "Recruiter",
};

function trustOf(status: ApiPerson["email_status"]): NonNullable<Person["email"]>["trust"] | null {
  switch (status) {
    case "published":
    case "verified":
      return "Verified";
    case "accept_all":
      return "Likely";
    case "bounced":
      return null;
    default:
      return "Unverified";
  }
}

const PROVIDER: Record<string, string> = { hunter: "Hunter", apollo: "Apollo", prospeo: "Prospeo" };

/** An API person row in the notebook's shape. A bounced address is dropped: it is never offered again. */
export function personFromRow(row: ApiPerson, companyName?: string): Person {
  const trust = row.email ? trustOf(row.email_status) : null;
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
    ...(row.email && trust
      ? {
          email: {
            address: row.email,
            trust,
            provider: PROVIDER[row.email_provider ?? ""] ?? row.email_provider ?? "Company site",
            readDaysAgo: row.email_checked_at
              ? Math.max(0, Math.floor((Date.now() - Date.parse(row.email_checked_at)) / DAY_MS))
              : 0,
          },
        }
      : {}),
    relation: RELATION[row.role_category],
  };
}

export async function loadPeople(token: string, signal: AbortSignal): Promise<Person[]> {
  const page = await fetchPeople({ pageSize: PAGE_SIZE }, token, signal);
  return page.items.map((item: PersonListItem) => personFromRow(item, item.company_domain));
}
