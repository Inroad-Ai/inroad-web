"use client";

import { useRouter } from "next/navigation";

import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { useProfile } from "@/hooks/useProfile";
import { fetchReadiness } from "@/lib/api-client/client";
import { useLive } from "@/lib/data/use-live";

import { ReadinessCard } from "./ReadinessCard";
import { NoJobs } from "./TopJobs";

/**
 * Home with no jobs yet. The first search waits until the roles and the place are known, so
 * while they are missing this asks for them: saving the answers starts the search.
 */
export function JobBasics({ goalId }: { goalId: string }) {
  const router = useRouter();
  const { profile, loading } = useProfile();
  const readiness = useLive(
    (token, signal) => fetchReadiness(goalId, token, signal),
    `readiness:${goalId}`,
  );

  if (readiness.status === "loading" || loading) {
    return <ListSkeleton label="Checking what your search needs" rows={2} />;
  }
  if (readiness.status === "error" || readiness.data.ready_to_search) return <NoJobs />;
  return (
    <ReadinessCard
      goalId={goalId}
      profile={profile}
      locked={false}
      // The profile is read again by itself after a save.
      onSaved={() => undefined}
      onImport={() => router.push("/profile")}
      className=""
    />
  );
}
