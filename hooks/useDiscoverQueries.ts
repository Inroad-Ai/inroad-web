"use client";

import {
  fetchDiscoverChips,
  fetchDiscoverQueries,
  fetchDiscoverQueryResults,
  type DiscoverChips,
  type DiscoverQuery,
  type DiscoverQueryResults,
} from "@/lib/api-client/client";
import { useAsyncResource } from "@/hooks/useAsyncResource";

export function useDiscoverQueries() {
  const { data, loading, error } = useAsyncResource<DiscoverQuery[]>(
    [],
    (token, signal) => fetchDiscoverQueries(token, signal),
    [],
    "Could not load the search ideas.",
  );

  return { queries: data, loading, error };
}

const NO_CHIPS: DiscoverChips = { chips: [], complete: false, missing_fields: [] };

/** Search chips built from the signed-in user's profile. */
export function useDiscoverChips() {
  const { data, loading, error } = useAsyncResource<DiscoverChips>(
    NO_CHIPS,
    (token, signal) => fetchDiscoverChips(token, signal),
    [],
    "Could not load your search ideas.",
  );

  return {
    chips: data.chips,
    complete: data.complete,
    missingFields: data.missing_fields,
    loading,
    error,
  };
}

/** Results for one card, ranked for the signed-in user. Reloads when the slug changes;
 * a refreshKey above 0 skips the saved answer and searches again. */
export function useDiscoverQueryResults(slug: string | null, refreshKey = 0) {
  const { data, loading, error } = useAsyncResource<DiscoverQueryResults | null>(
    null,
    (token, signal) =>
      slug ? fetchDiscoverQueryResults(slug, token, signal, refreshKey > 0) : Promise.resolve(null),
    [slug, refreshKey],
    "Could not run this search.",
  );

  return { results: data, loading, error };
}
