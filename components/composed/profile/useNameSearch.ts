"use client";

import { useState } from "react";

import type { Profile } from "@/lib/api-client/client";
import {
  decideNameSearch,
  fetchNameSearch,
  runNameSearch,
  type NameMatch,
  type NameSearch,
} from "@/lib/api-client/profile-name-search";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { useLive } from "@/lib/data/use-live";

type Doing = "searching" | "answering" | null;

/** The search by name and the answers to it. `about` changes when the company or
 * city does, because they decide whether a search is possible. */
export function useNameSearch(onSaved: (profile: Profile) => void, about: string) {
  const state = useLive(fetchNameSearch, `profile-name-search:${about}`);
  const [doing, setDoing] = useState<Doing>(null);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  // What the last search or answer returned, until the reload behind it lands.
  const [latest, setLatest] = useState<{ over: NameSearch | null; data: NameSearch } | null>(null);

  const loaded = state.status === "ready" ? state.data : null;
  const data = latest && latest.over === loaded ? latest.data : loaded;

  async function run(what: Doing, action: (token: string) => Promise<NameSearch>) {
    setDoing(what);
    setError(null);
    try {
      const next = await action(await requireAccessToken());
      setLatest({ over: loaded, data: next });
      if (what === "searching") setSearched(true);
      state.reload();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That did not work. Try again.");
    } finally {
      setDoing(null);
    }
  }

  const search = () => run("searching", runNameSearch);

  const yes = (match: NameMatch) =>
    run("answering", async (token) => {
      const result = await decideNameSearch({ yes: [match.id] }, token);
      // Only a profile link changes the profile; a page is kept beside it.
      if (match.kind !== "page") onSaved(result.profile);
      return result.search;
    });

  const no = (match: NameMatch) =>
    run("answering", async (token) => (await decideNameSearch({ no: [match.id] }, token)).search);

  return { data, doing, error, searched, search, yes, no };
}
