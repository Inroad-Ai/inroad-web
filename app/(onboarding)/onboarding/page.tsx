import type { Metadata } from "next";
import { Suspense } from "react";

import { OnboardingFlow } from "@/components/composed/onboarding/OnboardingFlow";

export const metadata: Metadata = { title: "Set up - Introlee" };

export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingFlow />
    </Suspense>
  );
}
