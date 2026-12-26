import { Suspense, type ReactNode } from "react";

import { ExploreCompanies } from "@/components/composed/journeys/explore/ExploreCompanies";
import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { LiveCustomersPage } from "@/components/composed/journeys/founder/live/LiveCustomersPage";
import { CompaniesList } from "@/components/composed/journeys/jobseeker/CompaniesList";
import { JobsList } from "@/components/composed/journeys/jobseeker/JobsList";

/** Keeps the list mounted, with its filters, while a company opens over it. */
export default function CompaniesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense>
        <ByJourney
          views={{
            founder: <LiveCustomersPage />,
            job_seeker: <JobsList />,
            explore: <ExploreCompanies />,
            meet_people: <CompaniesList />,
          }}
        />
      </Suspense>
      {children}
    </>
  );
}
