import { Suspense } from "react";
import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { FounderResearch } from "@/components/composed/journeys/founder/FounderResearch";
import { JobSeekerDiscover } from "@/components/composed/journeys/jobseeker/JobSeekerDiscover";

export default function ResearchPage() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: (
            <NotOpenYet title="Discover">
              <FounderResearch />
            </NotOpenYet>
          ),
          job_seeker: <JobSeekerDiscover />,
        }}
        redirect={{ explore: "/explore", meet_people: "/contacts" }}
      />
    </Suspense>
  );
}
