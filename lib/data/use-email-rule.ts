"use client";

import { fetchConnections } from "@/lib/api-client/client";

import { connectedFinders, type Finder } from "./email-rule";
import { useLive } from "./use-live";

/** The email finders she has connected. Null until they are known; a failed
 * load also stays unknown rather than claiming nothing is connected. */
export function useEmailFinders(enabled = true): Finder[] | null {
  const state = useLive(
    (token, signal) => fetchConnections(token, signal),
    "connections:finders",
    enabled,
  );
  return state.status === "ready" ? connectedFinders(state.data) : null;
}
