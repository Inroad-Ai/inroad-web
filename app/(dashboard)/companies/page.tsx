import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { LiveCustomersPage } from "@/components/composed/journeys/founder/live/LiveCustomersPage";
import { CompaniesList } from "@/components/composed/journeys/jobseeker/CompaniesList";

export default function Page() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: <LiveCustomersPage />,
          job_seeker: <CompaniesList context="job" />,
          explore: <CompaniesList context="explore" />,
          meet_people: <CompaniesList />,
        }}
      />
    </Suspense>
  );
}
