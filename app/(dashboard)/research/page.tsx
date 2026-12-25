import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { JobSeekerDiscover } from "@/components/composed/journeys/jobseeker/JobSeekerDiscover";

export default function ResearchPage() {
  return (
    <Suspense>
      <ByJourney
        views={{
          job_seeker: <JobSeekerDiscover />,
        }}
        redirect={{
          founder: "/companies?tab=brief",
          explore: "/explore",
          meet_people: "/contacts",
        }}
      />
    </Suspense>
  );
}
