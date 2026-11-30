/**
 * Endpoints the backend has shipped but schema.d.ts does not describe yet.
 * Delete this file, and the `ClientPaths` in client.ts, after the next
 * `pnpm generate-api-client`.
 */

import type { MatchRunResult, Person, PersonOutcome } from "@/lib/types";

import type { paths } from "./schema";

interface Json<T> {
  content: { "application/json": T };
}

interface PendingPaths {
  "/api/companies/match": Omit<paths["/api/companies/match"], "get"> & {
    get: {
      parameters: { query?: { limit?: number }; header?: never; path?: never; cookie?: never };
      requestBody?: never;
      responses: { 200: Json<{ items: MatchRunResult[] }> };
    };
  };
  "/api/people/{person_id}/outcome": {
    post: {
      parameters: { query?: never; header?: never; path: { person_id: string }; cookie?: never };
      requestBody: { content: { "application/json": { outcome: PersonOutcome | null } } };
      responses: { 200: Json<Person> };
    };
  };
}

/** `paths` with the pending endpoints added; the match path already exists
 * there with `get?: never`, so it is rebuilt rather than intersected. */
export type ClientPaths = Omit<paths, keyof PendingPaths> & PendingPaths;
