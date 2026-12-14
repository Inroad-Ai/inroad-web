import { Suspense } from "react";
import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { FounderCustomers } from "@/components/composed/journeys/founder/FounderCustomers";
import { CompaniesList } from "@/components/composed/journeys/jobseeker/CompaniesList";

export default function Page() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: (
            <NotOpenYet title="Customers">
              <FounderCustomers />
            </NotOpenYet>
          ),
          job_seeker: <CompaniesList context="job" />,
          explore: <CompaniesList context="explore" />,
          meet_people: <CompaniesList />,
        }}
      />
    </Suspense>
  );
}
