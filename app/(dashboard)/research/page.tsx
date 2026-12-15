import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { FounderResearch } from "@/components/composed/journeys/founder/FounderResearch";
import { JobSeekerDiscover } from "@/components/composed/journeys/jobseeker/JobSeekerDiscover";

export default function ResearchPage() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: <FounderResearch />,
          job_seeker: <JobSeekerDiscover />,
        }}
        redirect={{ explore: "/explore", meet_people: "/contacts" }}
      />
    </Suspense>
  );
}
