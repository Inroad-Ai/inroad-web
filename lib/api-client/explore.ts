/** The Explore journey's calls: the industries Introlee covers, read from the
 * API's copy of what sourcing published, and the person's saved items. Same
 * transport and errors as client.ts. */

import { ApiError, apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type ApiIndustryCard = components["schemas"]["IndustryCard"];
export type ApiIndustry = components["schemas"]["IndustryOut"];
export type ApiProblem = components["schemas"]["ProblemOut"];
export type ApiCompanyCard = components["schemas"]["CompanyCard"];
export type ApiPeople = components["schemas"]["PeopleOut"];
export type ApiChanges = components["schemas"]["IndustryChangesOut"];
export type ApiMoving = components["schemas"]["MovingOut"];
export type ApiFeed = components["schemas"]["FeedOut"];
export type ApiIndustryAsk = components["schemas"]["IndustryAskOut"];
export type ApiPrimer = components["schemas"]["PrimerOut"];
export type ApiExploreSearch = components["schemas"]["ExploreSearch"];
export type ApiRelatedIndustry = components["schemas"]["RelatedIndustry"];
export type ApiAsk = components["schemas"]["ExploreAskOut"];
export type ApiSavedItem = components["schemas"]["SavedItemOut"];
export type ApiSavedKind = ApiSavedItem["kind"];
export type ApiRelation = ApiSavedItem["relation"];

const UNREACHABLE = "Could not reach Explore.";

/** Null when the API has no such industry or problem. */
async function orNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (caught) {
    if (caught instanceof ApiError && caught.status === 404) return null;
    throw caught;
  }
}

/** The most the API returns in one page. */
const COMPANY_PAGE = 500;

export async function fetchIndustries(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiIndustryCard[]> {
  const all: ApiIndustryCard[] = [];
  for (;;) {
    const result = await apiClient.GET("/api/explore", {
      params: { query: { offset: all.length } },
      headers: authHeaders(accessToken),
      signal,
    });
    const page = unwrap(result, UNREACHABLE);
    all.push(...page.industries);
    if (page.industries.length === 0 || all.length >= page.total) return all;
  }
}

/** The industry with every one of its companies, read page by page. */
export function fetchIndustry(
  slug: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiIndustry | null> {
  return orNull(async () => {
    const page = async (offset: number) =>
      unwrap(
        await apiClient.GET("/api/explore/{industry}", {
          params: {
            path: { industry: slug },
            query: { companies_limit: COMPANY_PAGE, companies_offset: offset },
          },
          headers: authHeaders(accessToken),
          signal,
        }),
        UNREACHABLE,
      );
    const industry = await page(0);
    let more = industry.companies_has_more;
    while (more) {
      const next = await page(industry.companies.length);
      industry.companies.push(...next.companies);
      more = next.companies_has_more && next.companies.length > 0;
    }
    return industry;
  });
}

export function fetchProblem(
  slug: string,
  problem: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiProblem | null> {
  return orNull(async () =>
    unwrap(
      await apiClient.GET("/api/explore/{industry}/problems/{problem}", {
        params: { path: { industry: slug, problem } },
        headers: authHeaders(accessToken),
        signal,
      }),
      UNREACHABLE,
    ),
  );
}

export function fetchIndustryPeople(
  slug: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiPeople | null> {
  return orNull(async () =>
    unwrap(
      await apiClient.GET("/api/explore/{industry}/people", {
        params: { path: { industry: slug } },
        headers: authHeaders(accessToken),
        signal,
      }),
      UNREACHABLE,
    ),
  );
}

/** How the industry's own counts moved between the versions the API holds. */
export function fetchChanges(
  slug: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiChanges | null> {
  return orNull(async () =>
    unwrap(
      await apiClient.GET("/api/explore/{industry}/changes", {
        params: { path: { industry: slug } },
        headers: authHeaders(accessToken),
        signal,
      }),
      UNREACHABLE,
    ),
  );
}

export function fetchMoving(
  slug: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiMoving | null> {
  return orNull(async () =>
    unwrap(
      await apiClient.GET("/api/explore/{industry}/moving", {
        params: { path: { industry: slug } },
        headers: authHeaders(accessToken),
        signal,
      }),
      UNREACHABLE,
    ),
  );
}

export async function fetchFeed(accessToken: string, signal?: AbortSignal): Promise<ApiFeed> {
  return unwrap(
    await apiClient.GET("/api/explore/feed", { headers: authHeaders(accessToken), signal }),
    UNREACHABLE,
  );
}

export function fetchPrimer(
  slug: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiPrimer | null> {
  return orNull(async () =>
    unwrap(
      await apiClient.GET("/api/explore/{industry}/primer", {
        params: { path: { industry: slug } },
        headers: authHeaders(accessToken),
        signal,
      }),
      UNREACHABLE,
    ),
  );
}

/** The question box: the page to open, or the industries we do cover. */
export async function askExplore(question: string, accessToken: string): Promise<ApiAsk> {
  const result = await apiClient.POST("/api/explore/ask", {
    body: { question },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

/** An industry the person named that Introlee does not list: found, or built. */
export async function askForIndustry(
  words: string,
  accessToken: string,
  location?: string,
): Promise<ApiIndustryAsk> {
  const result = await apiClient.POST("/api/explore/industries", {
    body: { words, location: location || null },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function fetchSearches(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiExploreSearch[]> {
  const result = await apiClient.GET("/api/explore/searches", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE).searches;
}

export async function hideSearch(id: string, accessToken: string): Promise<void> {
  const result = await apiClient.DELETE("/api/explore/searches/{search_id}", {
    params: { path: { search_id: id } },
    headers: authHeaders(accessToken),
  });
  if (result.error !== undefined) unwrap(result, UNREACHABLE);
}

export function fetchRelated(
  slug: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiRelatedIndustry[] | null> {
  return orNull(
    async () =>
      unwrap(
        await apiClient.GET("/api/explore/{industry}/related", {
          params: { path: { industry: slug } },
          headers: authHeaders(accessToken),
          signal,
        }),
        UNREACHABLE,
      ).industries,
  );
}

export async function fetchSaved(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiSavedItem[]> {
  const result = await apiClient.GET("/api/saved", { headers: authHeaders(accessToken), signal });
  return unwrap(result, UNREACHABLE).items;
}

export async function putSaved(
  item: {
    kind: ApiSavedKind;
    key: string;
    title: string;
    href: string;
    source_url?: string | null;
    relation: ApiRelation;
  },
  accessToken: string,
): Promise<ApiSavedItem> {
  const result = await apiClient.PUT("/api/saved/{kind}/{key}", {
    params: { path: { kind: item.kind, key: item.key } },
    body: {
      title: item.title,
      href: item.href,
      source_url: item.source_url,
      relation: item.relation,
    },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function deleteSaved(
  item: { kind: ApiSavedKind; key: string; relation: ApiRelation },
  accessToken: string,
): Promise<void> {
  const result = await apiClient.DELETE("/api/saved/{kind}/{key}", {
    params: { path: { kind: item.kind, key: item.key }, query: { relation: item.relation } },
    headers: authHeaders(accessToken),
  });
  if (result.error !== undefined) unwrap(result, UNREACHABLE);
}
