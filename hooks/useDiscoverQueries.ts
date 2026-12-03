"use client";

import {
  fetchDiscoverQueries,
  fetchDiscoverQueryResults,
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

/** Results for one card, ranked for the signed-in user. Reloads when the slug changes. */
export function useDiscoverQueryResults(slug: string | null) {
  const { data, loading, error } = useAsyncResource<DiscoverQueryResults | null>(
    null,
    (token, signal) =>
      slug ? fetchDiscoverQueryResults(slug, token, signal) : Promise.resolve(null),
    [slug],
    "Could not run this search.",
  );

  return { results: data, loading, error };
}
