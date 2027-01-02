"use client";

import { useCallback, useState } from "react";

import { fetchProfile, type Profile } from "@/lib/api-client/client";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { useOnInvalidate } from "@/lib/data/use-live";

interface UseProfileResult {
  profile: Profile | null;
  /** For a caller that saves: saveProfile returns the new row, and this
   * keeps the hook's copy in step without a refetch. */
  setProfile: (profile: Profile) => void;
  loading: boolean;
  error: string | null;
}

/** A null profile with no error means onboarding was never finished, which
 * callers route on. It is not a failure. */
export function useProfile(): UseProfileResult {
  const [version, setVersion] = useState(0);
  const { data, setData, loading, error } = useAsyncResource<Profile | null>(
    null,
    (token, signal) => fetchProfile(token, signal),
    [version],
    "Could not load your profile.",
  );
  // Ask Introlee can change the profile while it is on screen.
  useOnInvalidate(
    "profile",
    useCallback(() => setVersion((n) => n + 1), []),
  );

  return { profile: data, setProfile: setData, loading, error };
}
