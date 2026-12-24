"use client";

import { useEffect, useMemo } from "react";

import {
  askExplore,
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
import { companyById, ALL_PEOPLE } from "@/lib/workspace/fixtures";
import {
  COMMUNITIES,
  INDUSTRIES,
  MOVES,
  PEOPLE_TABS,
  PERSON_TAB,
  industryBySlug,
  matchIndustry,
  type Industry as FixtureIndustry,
  type PeopleTab,
} from "@/lib/workspace/fixtures/explore";
import type { Company, Sourced } from "@/lib/workspace/types";

import { dataSource } from "./flags";
import type { DataState } from "./types";
import { invalidate, useLive } from "./use-live";

export { PEOPLE_TABS, type PeopleTab };

/* What the Explore screens show. Mock mode fills it from the fixtures; live
 * mode from the API's copy of what inroad-sourcing published. A count that
 * was not read is null ("not known yet"), never 0. */

export interface ExploreSubArea {
  name: string;
  companies: number;
  rounds12m: number | null;
  hiring90d: number | null;
  /** The opt-in "Show which fit you" read; only the sample data has one yet. */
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
  /** "In one paragraph", written by InRoad; null until it is written. */
  paragraph: string | null;
  countsCaption: Sourced;
  primerReady: boolean;
}

/** A company named on a problem page: researched ones open in the app,
 * the others on their own site. */
export interface ExploreCompanyLink {
  key: string;
  name: string;
  href: string;
  external: boolean;
  line?: string;
}

export interface ExploreApproach {
  name: string;
  how?: string;
  tradeoff?: string;
  companies: ExploreCompanyLink[];
}

/** One software posting behind "Where software people fit". */
export interface ExploreRole {
  title: string;
  companyName: string;
  companyHref: string;
  postingUrl: string;
  daysAgo: number;
}

export interface ExploreProblem extends ExploreProblemCard {
  industryName: string;
  /** False once the newest read no longer has it; a saved link still opens. */
  active: boolean;
  approaches: ExploreApproach[];
  softwareFit: Sourced[];
  softwareRoles: ExploreRole[];
  /** Companies researched in full (sample data only). */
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
  /** In-app contact page (sample data) or the page that names them. */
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
  sources: { name: string; url: string; readDaysAgo: number }[];
}

export interface WithIndustry<T> {
  industryName: string;
  value: T;
}

/* ---- mock --------------------------------------------------------------- */

function mockIndustry(i: FixtureIndustry): ExploreIndustry {
  return {
    slug: i.slug,
    name: i.name,
    blurb: i.blurb,
    subAreas: i.subAreas,
    companiesTotal: i.subAreas.reduce((n, a) => n + a.companies, 0),
    problems: i.problems.map(({ slug, title, summary, companyCount }) => ({
      slug,
      title,
      summary,
      companyCount,
    })),
    paragraph: i.paragraph,
    countsCaption: i.countsCaption,
    primerReady: i.primer !== undefined,
  };
}

function researchedLink(id: string): ExploreCompanyLink | null {
  const c = companyById(id);
  return c ? { key: id, name: c.name, href: `/companies/${id}`, external: false } : null;
}

function mockProblem(slug: string, problemSlug: string): ExploreProblem | null {
  const industry = industryBySlug(slug);
  const p = industry?.problems.find((x) => x.slug === problemSlug);
  if (!industry || !p) return null;
  const researched = p.companyIds.map(companyById).filter((c): c is Company => c !== undefined);
  return {
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    companyCount: p.companyCount,
    industryName: industry.name,
    active: true,
    approaches: (p.approaches ?? []).map((a) => ({
      name: a.name,
      how: a.how,
      tradeoff: a.tradeoff,
      companies: a.companyIds
        .map(researchedLink)
        .filter((c): c is ExploreCompanyLink => c !== null),
    })),
    softwareFit: p.softwareFit ?? [],
    softwareRoles: [],
    researched,
    companies: [],
  };
}

function mockMoves(slug: string): ExploreMove[] {
  return MOVES.filter((m) => m.industry === slug).map((m) => ({
    id: m.id,
    daysAgo: m.daysAgo,
    kind: m.kind,
    text: m.text,
    note: m.note,
    source: m.source,
    sourceName: m.sourceName,
    companyHref: m.companyId ? `/companies/${m.companyId}` : undefined,
    personId: m.personId,
  }));
}

function mockPeople(slug: string): { people: ExplorePerson[]; communities: ExploreCommunity[] } {
  // The sample people and communities are climate tech's.
  if (slug !== "climate-tech") return { people: [], communities: [] };
  return {
    people: ALL_PEOPLE.filter((p) => PERSON_TAB[p.id] !== undefined).map((p) => ({
      id: p.id,
      name: p.name,
      headline: p.headline,
      tab: PERSON_TAB[p.id],
      why: p.why,
      href: `/contacts/${p.id}`,
      external: false,
      canWrite: true,
    })),
    communities: COMMUNITIES.map((c) => ({
      id: c.id,
      name: c.name,
      members: c.members,
      why: c.why,
    })),
  };
}

/* ---- live --------------------------------------------------------------- */

const DAY_MS = 86_400_000;

function daysSince(isoDate: string | null | undefined): number {
  if (!isoDate) return 0;
  const then = Date.parse(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate);
  return Number.isNaN(then) ? 0 : Math.max(0, Math.floor((Date.now() - then) / DAY_MS));
}

function siteLink(c: ApiCompanyCard): ExploreCompanyLink {
  return {
    key: c.domain,
    name: c.name,
    href: `https://${c.domain}`,
    external: true,
    line: c.one_line ?? c.quote,
  };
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
      companyHref: `https://${r.domain}`,
      postingUrl: r.url,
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

export function liveMoves(m: ApiMoving): ExploreMove[] {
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
    sourceUrl: e.source_url ?? undefined,
    companyHref: `https://${e.domain}`,
    domain: e.domain,
  };
}

const PERSON_TAB_OF: Record<string, PeopleTab> = {
  founder: "Founders",
  leader: "Founders",
  investor: "Investors",
  researcher: "Researchers",
};

export function livePeople(p: ApiPeople): {
  people: ExplorePerson[];
  communities: ExploreCommunity[];
} {
  return {
    people: p.people.map((x) => ({
      id: x.key,
      name: x.name,
      headline: x.company_name ? `${x.role}, ${x.company_name}` : x.role,
      tab: PERSON_TAB_OF[x.kind] ?? "Founders",
      why: [{ text: x.why, source: "public", sourceUrl: x.source_url ?? undefined }],
      href: x.source_url ?? undefined,
      external: true,
      canWrite: false,
      domains: x.domain ? [x.domain] : (x.backs ?? []),
    })),
    communities: p.communities.map((c) => ({
      id: c.url,
      name: c.name,
      url: c.url,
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
      .map((s) => ({ name: s.title, url: s.url ?? "", readDaysAgo: daysSince(s.on) })),
  };
}

/* ---- hooks -------------------------------------------------------------- */

function settle<T>(source: "mock" | "live", mock: DataState<T>, live: DataState<T>): DataState<T> {
  if (source === "mock") return mock;
  return live.status === "ready" || live.status === "error" ? live : { status: "loading" };
}

export function useExploreIndustries(): DataState<ExploreIndustry[]> {
  const source = dataSource("explore");
  const live = useLive(
    async (token, signal) => {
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
    },
    "explore:industries",
    source === "live",
  );
  const mock = useMemo<DataState<ExploreIndustry[]>>(
    () => ({ status: "ready", data: INDUSTRIES.map(mockIndustry) }),
    [],
  );
  return settle(source, mock, live);
}

/** Null data: we do not cover that industry (yet). */
export function useExploreIndustry(slug: string): DataState<ExploreIndustry | null> {
  const source = dataSource("explore");
  const live = useLive(
    async (token, signal) => {
      const a = await fetchIndustry(slug, token, signal);
      return a ? liveIndustry(a) : null;
    },
    `explore:industry:${slug}`,
    source === "live",
  );
  const mock = useMemo<DataState<ExploreIndustry | null>>(() => {
    const i = industryBySlug(slug);
    return { status: "ready", data: i ? mockIndustry(i) : null };
  }, [slug]);
  return settle(source, mock, live);
}

export function useExploreProblem(
  slug: string,
  problemSlug: string,
): DataState<ExploreProblem | null> {
  const source = dataSource("explore");
  const live = useLive(
    async (token, signal) => {
      const p = await fetchProblem(slug, problemSlug, token, signal);
      return p ? liveProblem(p) : null;
    },
    `explore:problem:${slug}:${problemSlug}`,
    source === "live",
  );
  const mock = useMemo<DataState<ExploreProblem | null>>(
    () => ({ status: "ready", data: mockProblem(slug, problemSlug) }),
    [slug, problemSlug],
  );
  return settle(source, mock, live);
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
export function useExploreFeed(version: string): DataState<ExploreFeed> {
  const source = dataSource("explore");
  const live = useLive(
    async (token, signal) => liveFeed(await fetchFeed(token, signal)),
    `explore:feed:${version}`,
    source === "live",
  );
  if (source !== "live") return { status: "ready", data: { following: 0, items: [], newest: [] } };
  return live;
}

export function useExploreMoves(slug: string): DataState<ExploreMove[] | null> {
  const source = dataSource("explore");
  const live = useLive(
    async (token, signal) => {
      const m = await fetchMoving(slug, token, signal);
      return m ? liveMoves(m) : null;
    },
    `explore:moving:${slug}`,
    source === "live",
  );
  const mock = useMemo<DataState<ExploreMove[] | null>>(
    () => ({ status: "ready", data: industryBySlug(slug) ? mockMoves(slug) : null }),
    [slug],
  );
  return settle(source, mock, live);
}

export function useExplorePeople(
  slug: string,
): DataState<{ people: ExplorePerson[]; communities: ExploreCommunity[] } | null> {
  const source = dataSource("explore");
  const live = useLive(
    async (token, signal) => {
      const p = await fetchIndustryPeople(slug, token, signal);
      return p ? livePeople(p) : null;
    },
    `explore:people:${slug}`,
    source === "live",
  );
  const mock = useMemo(
    () =>
      ({
        status: "ready",
        data: industryBySlug(slug) ? mockPeople(slug) : null,
      }) as DataState<{ people: ExplorePerson[]; communities: ExploreCommunity[] } | null>,
    [slug],
  );
  return settle(source, mock, live);
}

/** The primer, or null value when none is written yet for this industry. */
export function useExplorePrimer(slug: string): DataState<ExplorePrimer | null> {
  const source = dataSource("explore");
  const live = useLive(
    async (token, signal) => {
      const p = await fetchPrimer(slug, token, signal);
      return p ? livePrimer(p) : null;
    },
    `explore:primer:${slug}`,
    source === "live",
  );
  const mock = useMemo<DataState<ExplorePrimer | null>>(
    () => ({ status: "ready", data: industryBySlug(slug)?.primer ?? null }),
    [slug],
  );
  return settle(source, mock, live);
}

export type AskAnswer = { href: string } | { covered: string[] };

/** The question box. Live: the API's word match (it never stores the
 * question). Mock: the sample keywords. */
export async function askQuestion(question: string): Promise<AskAnswer> {
  if (dataSource("explore") === "mock") {
    const hit = matchIndustry(question);
    return hit ? { href: `/explore/${hit.slug}` } : { covered: INDUSTRIES.map((i) => i.name) };
  }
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

export type IndustryAsk = ApiIndustryAsk;
export type IndustryProgress = NonNullable<ApiIndustryAsk["progress"]>;

const RECHECK_MS = 4_000;

/** Asks for an industry Inroad does not list yet; asked again while it is
 * being built, and the industry list is reloaded once it is ready. */
export function useIndustryAsk(
  words: string | undefined,
  location?: string,
): DataState<IndustryAsk> | null {
  const live = dataSource("explore") === "live" && Boolean(words?.trim());
  const state = useLive(
    async (token) => askForIndustry(words ?? "", token, location),
    `explore:ask-industry:${words ?? ""}:${location ?? ""}`,
    live,
  );
  const waiting =
    state.status === "ready" &&
    (state.data.state === "building" || state.data.state === "collecting");
  const { reload } = state;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(reload, RECHECK_MS);
    return () => clearInterval(timer);
  }, [waiting, reload]);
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
export function useExploreSearches(): DataState<ExploreSearch[]> & { reload: () => void } {
  const live = dataSource("explore") === "live";
  const state = useLive(
    async (token, signal) => fetchSearches(token, signal),
    "explore:searches",
    live,
  );
  if (!live) return { status: "ready", data: [], reload: () => undefined };
  return state;
}

export async function forgetSearch(id: string): Promise<void> {
  await hideSearch(id, await requireAccessToken());
  invalidate("explore:searches");
}

/** Industries close to `slug`, for "Recommended for you". */
export function useRelatedIndustries(slug: string | undefined): DataState<RelatedIndustry[]> {
  const live = dataSource("explore") === "live" && Boolean(slug);
  const state = useLive(
    async (token, signal) => (await fetchRelated(slug ?? "", token, signal)) ?? [],
    `explore:related:${slug ?? ""}`,
    live,
  );
  return live ? state : { status: "ready", data: [] };
}
