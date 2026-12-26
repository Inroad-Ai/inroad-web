import { useRouter } from "next/navigation";

import { landingPathHref, rememberLandingText } from "@/lib/journeys/landing-path";
import type { LandingPipeline } from "@/lib/landing/landing-copy";

/** Keeps what was typed for onboarding, then starts sign-up on that path. A signed-in
 * visitor already has a workspace, so they go straight to it. */
export function useStartSearch(signedIn: boolean) {
  const router = useRouter();
  return (pipeline: LandingPipeline, text: string) => {
    if (signedIn) {
      router.push("/overview");
      return;
    }
    rememberLandingText(text);
    router.push(landingPathHref(pipeline));
  };
}
