"use client";

import { useEffect, useState } from "react";

import {
  askExplore,
  fetchChanges,
  fetchIndustries,
  fetchIndustry,
  fetchIndustryPeople,
  askForIndustry,
  fetchFeed,
  fetchMoving,
  fetchPrimer,
  fetchProblem,
  fetchRelated,
  fetchSearches,
  hideSearch,
  type ApiChanges,
  type ApiCompanyCard,
  type ApiExploreSearch,
  type ApiRelatedIndustry,
  type ApiIndustry,
  type ApiFeed,
  type ApiIndustryAsk,
  type ApiMoving,
  type ApiPeople,
  type ApiPrimer,
  type ApiProblem,
} from "@/lib/api-client/explore";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { safeHref } from "@/lib/safe-href";
import type { Company, Sourced } from "@/lib/workspace/types";

import { pollAsk } from "./ask-poll";
import type { ApiIndustryPreview } from "./explore-preview";
import type { DataState, Reloadable } from "./types";
import { invalidate, useLive } from "./use-live";

export const PEOPLE_TABS = ["Founders", "Investors", "Researchers", "Communities"] as const;
export type PeopleTab = (typeof PEOPLE_TABS)[number];

/* What the Explore screens show, from the API's copy of what inroad-sourcing
 * published. A count that was not read is null ("not known yet"), never 0. */

export interface ExploreSubArea {
  name: string;
  companies: number;
  rounds12m: number | null;
  hiring90d: number | null;
  /** The opt-in "Show which fit you" read; the API does not send one yet. */
  fit?: { level: "High" | "Medium" | "Low"; why: string };
}

export interface ExploreProblemCard {
  slug: string;
  title: string;
  summary: string;
  companyCount: number;
}

export interface ExploreIndustry {
  slug: string;
  name: string;
  blurb: string;
  subAreas: ExploreSubArea[];
  companiesTotal: number;
  problems: ExploreProblemCard[];
  /** "In one paragraph", written by Introlee; null until it is written. */
  paragraph: string | null;
  countsCaption: Sourced;
  primerReady: boolean;
}

/** A company named on a problem page: researched ones open in the app,
 * the others on their own site. */
export interface ExploreCompanyLink {
  key: string;
  name: string;
  /** Undefined when there is no safe link: the name shows as plain text. */
  href?: string;
  external: boolean;
  line?: string;
}

export interface ExploreApproach {
  name: string;
  how?: string;
  tradeoff?: string;
  companies: ExploreCompanyLink[];
}

/** One company in the market table, with the facts sourcing found. A fact it
 * did not find is null here and shows as a dash, never 0 (see
 * lib/explore/company-facts). The counts (roles, rounds, hiring) are real
 * observations, so 0 there means zero seen. */
export interface ExploreCompany {
  key: string;
  name: string;
  /** The company's own site, or undefined when the domain is not a safe link. */
  site?: string;
  oneLine: string;
  quote: string;
  quoteUrl?: string;
  /** The part of the market it is in, by name. */
  subIndustry: string | null;
  problem: string | null;
  problemSlug: string | null;
  foundedYear: number | null;
  teamSize: number | null;
  country: string | null;
  charge: string | null;
  chargeUrl?: string;
  latestFunding: ApiCompanyCard["latest_funding"];
  softwareRoles90d: number;
  fundingRounds12m: number;
  hiringPosts90d: number;
  roleWords: string[];
  sources: { name: string; url?: string }[];
}

/** One part of a market, with the counts the map sizes it by. */
export interface ExplorePart {
  slug: string;
  name: string;
  companies: number;
  /** How many of them have a start year we know. */
  knownYear: number;
  /** Started this year or last year; null when we know no start year at all. */
  newCompanies: number | null;
  rounds12m: number | null;
  hiring90d: number | null;
}

/** An industry's companies for the market table, with the day they were read. */
export interface ExploreMarket {
  slug: string;
  name: string;
  readOn: string;
  companiesTotal: number;
  parts: ExplorePart[];
  companies: ExploreCompany[];
}

/** The whole market's counts on one day. */
export interface ExploreCount {
  readOn: string;
  companies: number;
  newCompanies: number | null;
  rounds12m: number | null;
  hiring90d: number | null;
}

/** The newest count and the one before it, or null when there is only one. */
export interface ExploreCounts {
  current: ExploreCount;
  previous: ExploreCount | null;
}

/** One software posting behind "Where software people fit". */
export interface ExploreRole {
  title: string;
  companyName: string;
  companyHref?: string;
  postingUrl?: string;
  daysAgo: number;
}

export interface ExploreProblem extends ExploreProblemCard {
  industryName: string;
  /** False once the newest read no longer has it; a saved link still opens. */
  active: boolean;
  approaches: ExploreApproach[];
  softwareFit: Sourced[];
  softwareRoles: ExploreRole[];
  /** Companies researched in full; the API does not send these yet. */
  researched: Company[];
  /** Every company placed in the problem, from the published read. */
  companies: ExploreCompanyLink[];
}

export type ExploreMoveKind = "Funding" | "Hiring" | "Launches" | "People" | "News";

export interface ExploreMove {
  id: string;
  daysAgo: number;
  kind: ExploreMoveKind;
  text: string;
  note?: string;
  source: Sourced["source"];
  sourceName: string;
  sourceUrl?: string;
  companyHref?: string;
  personId?: string;
  /** The company the news is about, to match people you follow. */
  domain?: string;
}

export interface ExplorePerson {
  id: string;
  name: string;
  headline: string;
  tab: PeopleTab;
  why: Sourced[];
  /** The page that names them. */
  href?: string;
  external: boolean;
  canWrite: boolean;
  /** Their company, or the companies an investor backs: their news is theirs. */
  domains?: string[];
}

export interface ExploreCommunity {
  id: string;
  name: string;
  members?: string;
  url?: string;
  why: Sourced;
}

export interface ExplorePrimer {
  readMinutes: number;
  readDaysAgo: number;
  sections: { heading: string; paragraphs: string[] }[];
  sources: { name: string; url?: string; readDaysAgo: number }[];
}

export interface WithIndustry<T> {
  industryName: string;
  value: T;
}

/* ---- live --------------------------------------------------------------- */

const DAY_MS = 86_400_000;

function daysSince(isoDate: string | null | undefined): number {
  if (!isoDate) return 0;
  const then = Date.parse(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate);
  return Number.isNaN(then) ? 0 : Math.max(0, Math.floor((Date.now() - then) / DAY_MS));
}

/** A company's own site, or undefined when its domain does not make a safe link. */
const siteOf = (domain: string | null | undefined) =>
  domain ? (safeHref(`https://${domain}`) ?? undefined) : undefined;

function siteLink(c: ApiCompanyCard): ExploreCompanyLink {
  return {
    key: c.domain,
    name: c.name,
    href: siteOf(c.domain),
    external: true,
    line: c.one_line ?? c.quote,
  };
}

const safeOf = (url: string | null | undefined) => (url ? (safeHref(url) ?? undefined) : undefined);

function liveCompany(c: ApiCompanyCard, partNames: Map<string, string>): ExploreCompany {
  const part = c.sub_industry ?? null;
  return {
    key: c.domain,
    name: c.name,
    site: siteOf(c.domain),
    oneLine: c.one_line ?? c.quote,
    quote: c.quote,
    quoteUrl: safeOf(c.quote_url),
    subIndustry: part && (partNames.get(part) ?? part),
    problem: c.problem ?? null,
    problemSlug: c.problem_slug ?? null,
    foundedYear: c.founded_year ?? null,
    teamSize: c.team_size ?? null,
    country: c.country ?? null,
    charge: c.charge ?? null,
    chargeUrl: safeOf(c.charge_url),
    latestFunding: c.latest_funding ?? null,
    softwareRoles90d: c.software_roles_90d,
    fundingRounds12m: c.funding_rounds_12m,
    hiringPosts90d: c.hiring_posts_90d,
    roleWords: c.role_words,
    sources: c.sources.map((s) => ({ name: s.source, url: safeOf(s.url) })),
  };
}

export function liveMarket(a: ApiIndustry): ExploreMarket {
  // A company card carries only the part's slug; the name is on the industry.
  const partNames = new Map(a.sub_industries.map((s) => [s.slug, s.name]));
  return {
    slug: a.slug,
    name: a.name,
    readOn: a.read_on,
    companiesTotal: a.companies_total,
    parts: a.sub_industries.map((s) => ({
      slug: s.slug,
      name: s.name,
      companies: s.companies,
      knownYear: s.known_year,
      newCompanies: s.known_year > 0 ? s.started_recent : null,
      rounds12m: s.funding_rounds_12m ?? null,
      hiring90d: s.hiring_posts_90d ?? null,
    })),
    companies: a.companies.map((c) => liveCompany(c, partNames)),
  };
}

const liveCount = (p: ApiChanges["current"]): ExploreCount => ({
  readOn: p.read_on,
  companies: p.companies,
  newCompanies: p.known_year > 0 ? p.started_recent : null,
  rounds12m: p.funding_rounds_12m ?? null,
  hiring90d: p.hiring_posts_90d ?? null,
});

export function liveCounts(c: ApiChanges): ExploreCounts {
  return { current: liveCount(c.current), previous: c.previous ? liveCount(c.previous) : null };
}

export function liveIndustry(a: ApiIndustry): ExploreIndustry {
  return {
    slug: a.slug,
    name: a.name,
    blurb: a.blurb,
    subAreas: a.sub_industries.map((s) => ({
      name: s.name,
      companies: s.companies,
      rounds12m: s.funding_rounds_12m ?? null,
      hiring90d: s.hiring_posts_90d ?? null,
    })),
    companiesTotal: a.companies_total,
    problems: a.problems
      .filter((p) => p.kind !== "unknown")
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        companyCount: p.company_count,
      })),
    paragraph: a.summary ?? null,
    countsCaption: {
      text: a.sources_note,
      source: "public",
      readDaysAgo: daysSince(a.read_on),
      confidence: "Medium",
    },
    primerReady: a.primer_ready,
  };
}

export function liveProblem(p: ApiProblem): ExploreProblem {
  const all = [...p.approaches.flatMap((a) => a.companies), ...p.other_companies];
  return {
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    companyCount: all.length,
    industryName: p.industry_name,
    active: p.active,
    approaches: p.approaches.map((a) => ({ name: a.name, companies: a.companies.map(siteLink) })),
    softwareFit: p.software_fit
      ? [{ text: p.software_fit, source: "public", confidence: "Medium" }]
      : [],
    softwareRoles: (p.software_roles ?? []).map((r) => ({
      title: r.title,
      companyName: r.company_name,
      companyHref: siteOf(r.domain),
      postingUrl: safeHref(r.url) ?? undefined,
      daysAgo: daysSince(r.seen_on),
    })),
    researched: [],
    companies: all.map(siteLink),
  };
}

const MOVE_KIND: Record<ApiMoving["items"][number]["kind"], ExploreMoveKind> = {
  funding: "Funding",
  hiring: "Hiring",
  launch: "Launches",
  other: "News",
};

export function liveMoves(m: Pick<ApiMoving, "items">): ExploreMove[] {
  return m.items.map(liveMove);
}

function liveMove(e: ApiMoving["items"][number]): ExploreMove {
  return {
    id: e.key,
    daysAgo: daysSince(e.happened_on),
    kind: MOVE_KIND[e.kind],
    text: e.title,
    note: e.proof,
    source: "public",
    sourceName: e.source_name,
    sourceUrl: safeHref(e.source_url) ?? undefined,
    companyHref: siteOf(e.domain),
    domain: e.domain,
  };
}

const PERSON_TAB_OF: Record<string, PeopleTab> = {
  founder: "Founders",
  leader: "Founders",
  investor: "Investors",
  researcher: "Researchers",
};

export function livePeople(p: Omit<ApiPeople, "industry_slug"> & Partial<ApiPeople>): {
  people: ExplorePerson[];
  communities: ExploreCommunity[];
} {
  return {
    people: p.people.map((x) => ({
      id: x.key,
      name: x.name,
      headline: x.company_name ? `${x.role}, ${x.company_name}` : x.role,
      tab: PERSON_TAB_OF[x.kind] ?? "Founders",
      why: [{ text: x.why, source: "public", sourceUrl: safeHref(x.source_url) ?? undefined }],
      href: safeHref(x.source_url) ?? undefined,
      external: true,
      canWrite: false,
      domains: x.domain ? [x.domain] : (x.backs ?? []),
    })),
    communities: p.communities.map((c) => ({
      id: c.url,
      name: c.name,
      url: safeHref(c.url) ?? undefined,
      why: { text: c.why_join, source: "public" },
    })),
  };
}

export function livePrimer(p: ApiPrimer): ExplorePrimer | null {
  if (p.status !== "ready" || p.sections.length === 0) return null;
  const words = p.sections
    .flatMap((s) => s.sentences)
    .reduce((n, s) => n + s.text.split(/\s+/).length, 0);
  return {
    readMinutes: Math.max(1, Math.round(words / 220)),
    readDaysAgo: daysSince(p.written_on),
    sections: p.sections.map((s) => ({
      heading: s.heading,
      // One paragraph per section; each sentence keeps its [n] markers.
      paragraphs: [
        s.sentences.map((x) => `${x.text}${x.sources.map((n) => ` [${n}]`).join("")}`).join(" "),
      ],
    })),
    sources: [...p.sources]
      .sort((a, b) => a.n - b.n)
      .map((s) => ({
        name: s.title,
        url: safeHref(s.url) ?? undefined,
        readDaysAgo: daysSince(s.on),
      })),
  };
}

/* ---- hooks -------------------------------------------------------------- */

export function useExploreIndustries(): Reloadable<ExploreIndustry[]> {
  return useLive(async (token, signal) => {
    const cards = await fetchIndustries(token, signal);
    return cards.map<ExploreIndustry>((c) => ({
      slug: c.slug,
      name: c.name,
      blurb: c.blurb,
      subAreas: [],
      companiesTotal: c.companies,
      problems: [],
      paragraph: null,
      countsCaption: { text: "", source: "public", readDaysAgo: daysSince(c.read_on) },
      primerReady: false,
    }));
  }, "explore:industries");
}

/** Null data: we do not cover that industry (yet). */
export function useExploreIndustry(slug: string): Reloadable<ExploreIndustry | null> {
  return useLive(async (token, signal) => {
    const a = await fetchIndustry(slug, token, signal);
    return a ? liveIndustry(a) : null;
  }, `explore:industry:${slug}`);
}

/** Null data: we do not cover that industry (yet). */
export function useExploreCompanies(slug: string): Reloadable<ExploreMarket | null> {
  return useLive(async (token, signal) => {
    const a = await fetchIndustry(slug, token, signal);
    return a ? liveMarket(a) : null;
  }, `explore:companies:${slug}`);
}

/** An industry and its companies from one read, for a page that shows both. Null data: we do
 * not cover that industry (yet). */
export function useExploreOverview(
  slug: string,
): Reloadable<{ industry: ExploreIndustry; market: ExploreMarket } | null> {
  return useLive(
    async (token, signal) => {
      const a = await fetchIndustry(slug, token, signal);
      return a ? { industry: liveIndustry(a), market: liveMarket(a) } : null;
    },
    `explore:overview:${slug}`,
    true,
    { shared: true },
  );
}

export function useExploreCounts(slug: string): Reloadable<ExploreCounts | null> {
  return useLive(async (token, signal) => {
    const c = await fetchChanges(slug, token, signal);
    return c ? liveCounts(c) : null;
  }, `explore:counts:${slug}`);
}

export function useExploreProblem(
  slug: string,
  problemSlug: string,
): Reloadable<ExploreProblem | null> {
  return useLive(async (token, signal) => {
    const p = await fetchProblem(slug, problemSlug, token, signal);
    return p ? liveProblem(p) : null;
  }, `explore:problem:${slug}:${problemSlug}`);
}

/** A move on the Home feed: which industry, and why it is yours. */
export interface ExploreFeedMove extends ExploreMove {
  industrySlug: string;
  industryName: string;
  because?: string;
}

export interface ExploreFeed {
  following: number;
  items: ExploreFeedMove[];
  newest: ExploreFeedMove[];
}

export function liveFeed(f: ApiFeed): ExploreFeed {
  const one = (e: ApiFeed["items"][number]): ExploreFeedMove => ({
    ...liveMove(e),
    industrySlug: e.industry_slug,
    industryName: e.industry_name,
    because: e.because ?? undefined,
  });
  return { following: f.following, items: f.items.map(one), newest: f.newest.map(one) };
}

/** The Home feed. `version` changes when follows or saves change, so it reads again. */
export function useExploreFeed(version: string): Reloadable<ExploreFeed> {
  return useLive(
    async (token, signal) => liveFeed(await fetchFeed(token, signal)),
    `explore:feed:${version}`,
  );
}

export function useExploreMoves(slug: string): Reloadable<ExploreMove[] | null> {
  return useLive(
    async (token, signal) => {
      const m = await fetchMoving(slug, token, signal);
      return m ? liveMoves(m) : null;
    },
    `explore:moving:${slug}`,
    true,
    { shared: true },
  );
}

export function useExplorePeople(
  slug: string,
): Reloadable<{ people: ExplorePerson[]; communities: ExploreCommunity[] } | null> {
  return useLive(async (token, signal) => {
    const p = await fetchIndustryPeople(slug, token, signal);
    return p ? livePeople(p) : null;
  }, `explore:people:${slug}`);
}

/** The primer, or null value when none is written yet for this industry. */
export function useExplorePrimer(slug: string): Reloadable<ExplorePrimer | null> {
  return useLive(async (token, signal) => {
    const p = await fetchPrimer(slug, token, signal);
    return p ? livePrimer(p) : null;
  }, `explore:primer:${slug}`);
}

export const MOVING_FILTERS = [
  "All",
  "Funding",
  "Hiring",
  "Launches",
  "People you follow",
] as const;
export type MovingFilter = (typeof MOVING_FILTERS)[number];

const KIND_FILTER: Record<string, MovingFilter> = {
  funding: "Funding",
  hiring: "Hiring",
  launch: "Launches",
  launches: "Launches",
  following: "People you follow",
};

/** The What is moving filter a link asks for with `?kind=` (the question box
 * sends hiring, funding or launch). Anything else shows everything. */
export function movingFilterOf(kind: string | null | undefined): MovingFilter {
  const key = kind?.trim().toLowerCase() ?? "";
  return Object.hasOwn(KIND_FILTER, key) ? KIND_FILTER[key] : "All";
}

export type AskAnswer = { href: string } | { covered: string[] };

/** The question box: the API's word match (it never stores the question). */
export async function askQuestion(question: string): Promise<AskAnswer> {
  const answer = await askExplore(question, await requireAccessToken());
  return answer.status === "found" && answer.href
    ? { href: answer.href }
    : { covered: answer.covered ?? [] };
}

const GENERIC_WORDS = new Set([
  "and",
  "the",
  "for",
  "in",
  "industry",
  "companies",
  "company",
  "sector",
]);

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !GENERIC_WORDS.has(w));

const sameWord = (a: string, o: string) =>
  a === o || (a.length >= 4 && o.startsWith(a)) || (o.length >= 4 && a.startsWith(o));

/** The industry in the list that the person's words name, by its own name and
 * slug only, so a new industry in the database is matched with no code change.
 * Their words and the name's words must be the same both ways: "AI" is not
 * "AI infrastructure" and "AI video" is not either; those are industries
 * still to be built. Synonyms ("healthcare") are left to sourcing. */
export function industryNamed<T extends { slug: string; name: string }>(
  said: string | undefined,
  industries: readonly T[],
): T | undefined {
  const text = said?.trim().toLowerCase();
  if (!text) return undefined;
  const exact = industries.find(
    (i) => i.slug === text.replace(/\s+/g, "-") || i.name.toLowerCase() === text,
  );
  if (exact) return exact;
  const asked = wordsOf(text);
  if (!asked.length) return undefined;
  let best: { industry: T; score: number } | undefined;
  for (const industry of industries) {
    const own = wordsOf(`${industry.name} ${industry.slug}`);
    const named = wordsOf(industry.name);
    const covers = (a: string[], b: string[]) => a.every((x) => b.some((y) => sameWord(x, y)));
    if (!(covers(asked, own) && covers(named, asked))) continue;
    const score = new Set(own).size;
    if (!best || score < best.score) best = { industry, score };
  }
  return best?.industry;
}

/** Words a goal sentence uses around an industry without naming one. */
const GOAL_FILLER = new Set([
  ...GENERIC_WORDS,
  "a",
  "an",
  "of",
  "to",
  "on",
  "at",
  "about",
  "into",
  "with",
  "my",
  "me",
  "some",
  "any",
  "new",
  "industries",
  "sectors",
  "market",
  "markets",
  "space",
  "field",
  "area",
  "areas",
  "understand",
  "explore",
  "exploring",
  "learn",
  "learning",
  "know",
  "find",
  "look",
  "see",
  "get",
  "pick",
  "choose",
  "more",
  "one",
  "different",
  "interesting",
  "good",
  "best",
  "role",
  "roles",
  "job",
  "jobs",
  "work",
  "working",
  "software",
  "startup",
  "startups",
  "something",
  "anything",
  "else",
  "things",
  "which",
  "what",
  "where",
  "how",
  "want",
  "like",
  "would",
  "is",
  "are",
  "that",
  "this",
  "from",
  "help",
]);

/** Whether a goal's words name an industry at all, so Home does not ask
 * Introlee to build one for "Understand an industry" or "Explore something new". */
export function namesIndustry(said: string | undefined): boolean {
  if (!said?.trim()) return false;
  // "space" and "software" are filler in a goal unless they are the industry itself.
  if (/^\s*(software|space)\s*$|\b(software|space) (industry|sector|market)\b/i.test(said))
    return true;
  return said
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .some((w) => w.length >= 2 && !GOAL_FILLER.has(w));
}

/** `preview` is new in the API and not in the generated types yet. */
export type IndustryAsk = ApiIndustryAsk & { preview?: ApiIndustryPreview | null };
export type IndustryProgress = NonNullable<ApiIndustryAsk["progress"]>;

const RECHECK_MS = 4_000;

const stillBuilding = (a: IndustryAsk) => a.state === "building" || a.state === "collecting";

const UNAVAILABLE_ASKS = 4;

/** Asks for an industry Introlee does not list yet; asked again while it is
 * being built, and the industry list is reloaded once it is ready. A failed
 * ask keeps what is on screen and is tried again (ask-poll.ts). */
export function useIndustryAsk(
  words: string | undefined,
  location?: string,
): DataState<IndustryAsk> | null {
  const live = Boolean(words?.trim());
  const [state, setState] = useState<DataState<IndustryAsk>>({ status: "loading" });
  useEffect(() => {
    if (!live) return;
    setState({ status: "loading" });
    const controller = new AbortController();
    const ask = async () => askForIndustry(words ?? "", await requireAccessToken(), location);
    // Sourcing being briefly away is answered with a 200: say so at once, and
    // ask a few more times in case it comes back.
    let unavailable = 0;
    void pollAsk(ask, {
      pending: (answer) =>
        stillBuilding(answer) ||
        (answer.state === "unavailable" && ++unavailable < UNAVAILABLE_ASKS),
      onAnswer: (data) => setState({ status: "ready", data }),
      onFail: (message) => setState({ status: "error", message }),
      signal: controller.signal,
      intervalMs: RECHECK_MS,
    });
    return () => controller.abort();
  }, [live, words, location]);
  const ready = state.status === "ready" && state.data.state === "ready";
  useEffect(() => {
    if (ready) {
      invalidate("explore:industries");
      invalidate("explore:searches");
    }
  }, [ready]);
  return live ? state : null;
}

export type ExploreSearch = ApiExploreSearch;
export type RelatedIndustry = ApiRelatedIndustry;

/** The industries this person searched for, newest first. */
export function useExploreSearches(): Reloadable<ExploreSearch[]> {
  return useLive(async (token, signal) => fetchSearches(token, signal), "explore:searches");
}

export async function forgetSearch(id: string): Promise<void> {
  await hideSearch(id, await requireAccessToken());
  invalidate("explore:searches");
}

/** Industries close to `slug`, for "Recommended for you". */
export function useRelatedIndustries(slug: string | undefined): DataState<RelatedIndustry[]> {
  const live = Boolean(slug);
  const state = useLive(
    async (token, signal) => (await fetchRelated(slug ?? "", token, signal)) ?? [],
    `explore:related:${slug ?? ""}`,
    live,
  );
  return live ? state : { status: "ready", data: [] };
}
