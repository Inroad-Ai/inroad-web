"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ApiError, startMatchRun, type Widen } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";

import { invalidate } from "@/lib/data/use-live";

import { isMissingProfile } from "./match-run";

/** Starts a profile match and moves to the page that follows it. The API
 * reuses a scan already running instead of starting a second one. */
export function useFindCompanies() {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [missingProfile, setMissingProfile] = useState(false);

  async function findCompanies(widen: Widen[] = []) {
    setStarting(true);
    setError("");
    setMissingProfile(false);
    try {
      const token = await ensureValidAccessToken();
      if (!token) {
        setError("Your session expired. Sign in again to run this.");
        return;
      }
      await startMatchRun(token, widen);
      invalidate("match");
      router.push("/companies");
    } catch (err) {
      if (isMissingProfile(err)) {
        setMissingProfile(true);
        return;
      }
      setError(err instanceof ApiError ? err.message : "Could not start the search. Try again.");
    } finally {
      setStarting(false);
    }
  }

  return { findCompanies, starting, error, missingProfile };
}
