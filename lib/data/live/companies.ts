import { companyDisplayName, buildBrief } from "@/lib/company-brief";
import { fetchCompanies, fetchCompany } from "@/lib/api-client/client";
import { matchReason, plainDate, uniqueReasons } from "@/lib/match-reason";
import type { Company as ApiCompany, CompanyDetail } from "@/lib/types";
import type { Company, Fact, Role, Signal, Sourced } from "@/lib/workspace/types";

const PAGE_SIZE = 100;
const DAY_MS = 86_400_000;

const daysSince = (iso: string | null | undefined): number =>
  iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / DAY_MS)) : 0;

const sourced = (text: string, source: Sourced["source"], sourceUrl?: string | null): Sourced => ({
  text,
  source,
  ...(sourceUrl ? { sourceUrl } : {}),
});

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const listedOn = (url: string | null | undefined): string =>
  url ? `Listed on ${hostOf(url)}` : "No link to the posting";

/** Only a stored date counts; older rows hold the post's own words instead. */
function postedDaysAgo(text: string | null | undefined): { postedDaysAgo: number } | null {
  return text && plainDate(text) ? { postedDaysAgo: daysSince(text) } : null;
}

const SIGNAL_KIND: Record<string, Signal["kind"]> = {
  funding: "Funding",
  hiring: "Hiring",
  product: "Product",
  product_launch: "Product",
  leadership: "People",
  people: "People",
};

const STAGE_LABEL: Record<string, string> = {
  researched: "Researched",
  contacted: "Contacted",
  responded: "Responded",
  interviewing: "Interviewing",
  closed: "Closed",
  rejected: "Closed",
};

function pipelineOf(row: ApiCompany): NonNullable<Company["pipeline"]> {
  return {
    stage: STAGE_LABEL[row.stage] ?? "Researched",
    since: Date.parse(row.contacted_at ?? row.updated_at),
    ...(row.stage === "rejected" ? { outcome: "Not moving forward" } : {}),
  };
}

/** What a list row can say: no research is loaded, so only the saved row's own fields. */
export function companyFromRow(row: ApiCompany): Company {
  const roles: Role[] = row.matched_role_title
    ? [
        {
          id: row.matched_role_url ?? row.matched_role_title,
          title: row.matched_role_title,
          where: "",
          evidence: listedOn(row.matched_role_url),
          ...(postedDaysAgo(row.matched_posted_text) ?? {}),
          fit: row.fit_score ?? null,
        },
      ]
    : [];
  const hiring = row.is_hiring && roles.length ? "verified" : "unknown";
  return {
    id: row.id,
    name: companyDisplayName(row),
    domain: row.domain,
    oneLiner: row.homepage_description ?? row.profile?.what_it_does ?? "",
    city: "",
    context: "job",
    score: row.fit_score ?? undefined,
    hiring: { level: hiring },
    inShort: row.profile?.what_it_does ?? row.homepage_description ?? "",
    facts: [],
    reasons: uniqueReasons((row.fit_reasons ?? []).map(matchReason)),
    mentions: [],
    roles,
    product: { description: row.homepage_description ?? "", customers: [] },
    similar: [],
    signals: [],
    sources: [],
    peopleIds: [],
    tags: row.profile?.tech_stack ?? [],
    pipeline: pipelineOf(row),
  };
}

/** The company page's content, from the saved row, its dossier and the match. */
export function companyFromDetail(detail: CompanyDetail): Company {
  const base = companyFromRow(detail);
  const brief = buildBrief(detail);
  const researchedAt = detail.latest_research?.researched_at ?? detail.updated_at;
  const readDaysAgo = daysSince(researchedAt);

  // Never claimed for a company we have not read: its row's own date is not a reading.
  const checked = detail.latest_research?.researched_at ? { checkedDaysAgo: readDaysAgo } : {};

  const roles: Role[] = (detail.fitting_roles ?? []).map((role) => ({
    id: role.key,
    title: role.title,
    where: role.reason,
    ...checked,
    ...(role.posted_at ? { postedDaysAgo: daysSince(role.posted_at) } : {}),
    evidence: listedOn(role.url),
    fit: role.match.score,
    ...(role.url ? {} : { evidenceKind: "post" as const }),
  }));

  const facts: Fact[] = [
    ...brief.about.map((e) => ({ label: e.label, ...sourced(e.text, "public", e.sourceUrl) })),
    ...brief.highlights.map((e) => ({
      label: e.label,
      ...sourced(e.text, "public", e.sourceUrl),
      readDaysAgo,
    })),
  ];

  const signals: Signal[] = brief.news.map((item, index) => ({
    id: `${detail.id}-news-${index}`,
    daysAgo: daysSince(item.date),
    kind: SIGNAL_KIND[item.kind.toLowerCase().replaceAll(" ", "_")] ?? "Press",
    text: item.title,
    source: "public",
    sourceName: hostOf(item.url),
  }));

  const reasons = uniqueReasons([
    ...(brief.why?.fitReason ? [matchReason(brief.why.fitReason)] : []),
    ...(brief.why?.whyNow ? [sourced(brief.why.whyNow, "public")] : []),
    ...base.reasons,
  ]);

  const matched = detail.skill_match?.matched ?? undefined;
  const missing = detail.skill_match?.missing ?? undefined;

  return {
    ...base,
    name: brief.name,
    oneLiner: brief.summary ?? base.oneLiner,
    inShort: brief.summary ?? base.inShort,
    city: brief.chips.find((chip) => /,/.test(chip)) ?? "",
    hiring: {
      level: roles.length || detail.is_hiring ? "verified" : "unknown",
      detail: brief.board?.label,
    },
    facts,
    reasons,
    mentions: brief.hooks.map((hook) => hook.text),
    roles: roles.length ? roles : base.roles.map((role) => ({ ...role, ...checked })),
    product: {
      description: brief.products.map((p) => p.name).join(", ") || base.product.description,
      customers: [],
      challenge: detail.profile?.biggest_challenge
        ? sourced(detail.profile.biggest_challenge, "inferred")
        : undefined,
    },
    signals,
    sources: (detail.latest_research?.sources ?? []).map((source) => ({
      name: source.title?.trim() || hostOf(source.url),
      usedFor: source.page_type.replaceAll("_", " "),
      readDaysAgo,
      state: "Read" as const,
    })),
    peopleIds: detail.people.map((person) => person.id),
    tags: brief.techStack,
    matched,
    missing,
    scoreParts: detail.match?.parts.map((part) => ({
      label: part.name,
      value: part.value ?? null,
      note: part.detail,
    })),
  };
}

export async function loadCompanies(token: string, signal: AbortSignal): Promise<Company[]> {
  const page = await fetchCompanies({ pageSize: PAGE_SIZE }, token, signal);
  return page.items.map(companyFromRow);
}

export async function loadCompany(
  id: string,
  token: string,
  signal: AbortSignal,
): Promise<Company> {
  return companyFromDetail(await fetchCompany(id, token, signal));
}
