import type { ApiMoving, ApiPeople } from "@/lib/api-client/explore";

import {
  liveMoves,
  livePeople,
  type ExploreCommunity,
  type ExploreMove,
  type ExplorePerson,
  type ExploreProblemCard,
} from "./explore";

/** What the API sends while an industry is researched for the first time: a few of each kind. */
export interface ApiIndustryPreview {
  companies: {
    domain: string;
    name: string;
    one_line?: string | null;
    sub_industry?: string | null;
    checked?: boolean;
  }[];
  parts: { slug: string; name: string; companies: number }[];
  events: ApiMoving["items"];
  people: ApiPeople["people"];
  problems: { slug: string; title: string; summary: string; company_count: number }[];
  communities: ApiPeople["communities"];
}

export interface EarlyCompany {
  key: string;
  name: string;
  site: string;
  line?: string;
  part?: string;
  /** False while its site is read: it may still be left out. */
  checked: boolean;
}

export interface EarlyPart {
  slug: string;
  name: string;
  companies: number;
}

/** What was found so far about an industry that is not open yet. */
export interface EarlyResults {
  companies: EarlyCompany[];
  parts: EarlyPart[];
  news: ExploreMove[];
  people: ExplorePerson[];
  problems: ExploreProblemCard[];
  communities: ExploreCommunity[];
}

export function earlyResults(
  preview: ApiIndustryPreview | null | undefined,
): EarlyResults | undefined {
  if (!preview) return undefined;
  const partNames = new Map(preview.parts.map((part) => [part.slug, part.name]));
  return {
    companies: preview.companies.map((company) => ({
      key: company.domain,
      name: company.name,
      site: `https://${company.domain}`,
      line: company.one_line ?? undefined,
      part: partNames.get(company.sub_industry ?? ""),
      checked: company.checked === true,
    })),
    parts: [...preview.parts].sort((a, b) => b.companies - a.companies),
    news: liveMoves({ items: preview.events }),
    ...livePeople({ people: preview.people, communities: preview.communities }),
    problems: preview.problems.map((problem) => ({
      slug: problem.slug,
      title: problem.title,
      summary: problem.summary,
      companyCount: problem.company_count,
    })),
  };
}
