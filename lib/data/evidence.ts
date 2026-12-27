"use client";

import { fetchOutreachEvidence } from "@/lib/api-client/client";

import { useLive } from "./use-live";

/** What the draft may quote about one person. Key the component by personId: useLive keeps the
 * old data while a new key loads. */
export function useEvidence(personId: string) {
  return useLive(
    (token, signal) => fetchOutreachEvidence(personId, token, signal),
    `evidence:${personId}`,
  );
}
