import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";

export default function ResearchPage() {
  return (
    <Suspense>
      <ByJourney
        views={{}}
        redirect={{
          job_seeker: "/companies",
          founder: "/companies?tab=brief",
          meet_people: "/contacts",
          explore: "/explore",
          general: "/goal",
        }}
      />
    </Suspense>
  );
}
