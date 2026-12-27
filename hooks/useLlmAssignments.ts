"use client";

import {
  fetchLlmAssignments,
  fetchLlmModels,
  type LlmAssignment,
  type LlmProviderModels,
} from "@/lib/api-client/client";
import { useAsyncResource } from "@/hooks/useAsyncResource";

interface LlmSettings {
  assignments: LlmAssignment[];
  models: LlmProviderModels[];
}

interface UseLlmAssignmentsResult {
  assignments: LlmAssignment[];
  /** The models each provider offers; the picker shows only these. */
  models: LlmProviderModels[];
  /** set/clear return the new list, so saves update without a refetch -
   * same convention as useConnections' setConnections. */
  setAssignments: (assignments: LlmAssignment[]) => void;
  loading: boolean;
  error: string | null;
}

export function useLlmAssignments(): UseLlmAssignmentsResult {
  const { data, setData, loading, error } = useAsyncResource<LlmSettings>(
    { assignments: [], models: [] },
    async (token, signal) => {
      const [assignments, models] = await Promise.all([
        fetchLlmAssignments(token, signal),
        fetchLlmModels(token, signal),
      ]);
      return { assignments, models };
    },
    [],
    "Could not load your model settings.",
  );

  return {
    assignments: data.assignments,
    models: data.models,
    setAssignments: (assignments) => setData((current) => ({ ...current, assignments })),
    loading,
    error,
  };
}
