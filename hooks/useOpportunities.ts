"use client";

import { fetchOpportunities, type Opportunities } from "@/lib/api-client/client";
import { useAsyncResource } from "@/hooks/useAsyncResource";

const PAGE_SIZE = 50;

interface UseOpportunitiesResult {
  page: Opportunities | null;
  loading: boolean;
  error: string | null;
}

export function useOpportunities(): UseOpportunitiesResult {
  const { data, loading, error } = useAsyncResource<Opportunities | null>(
    null,
    (token, signal) => fetchOpportunities(PAGE_SIZE, token, signal),
    [],
    "Could not load your opportunities.",
  );
  return { page: data, loading, error };
}
