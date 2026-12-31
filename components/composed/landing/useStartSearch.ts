import { useRouter } from "next/navigation";

import { landingPathHref, rememberLandingSearch } from "@/lib/journeys/landing-path";
import type { LandingPipeline } from "@/lib/landing/landing-copy";

/** False when the box was empty, so nothing started. */
export type StartSearch = (pipeline: LandingPipeline, text: string) => boolean;

/** Keeps what was typed for onboarding, then starts sign-up on that path. A signed-in
 * visitor already has a workspace, so they go straight to it. */
export function useStartSearch(signedIn: boolean): StartSearch {
  const router = useRouter();
  return (pipeline, text) => {
    if (signedIn) {
      router.push("/overview");
      return true;
    }
    if (!text.trim()) return false;
    rememberLandingSearch(pipeline, text);
    router.push(landingPathHref(pipeline));
    return true;
  };
}
