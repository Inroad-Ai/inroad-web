import { Suspense, type ReactNode } from "react";

import { LivePeoplePage } from "@/components/composed/journeys/founder/live/LiveDiscoverPages";
import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { PeoplePage } from "@/components/composed/journeys/people/PeoplePage";

export default function ContactsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense>
        <ByJourney
          views={{
            founder: <LivePeoplePage />,
            job_seeker: <PeoplePage />,
            explore: <PeoplePage />,
            meet_people: <PeoplePage />,
          }}
        />
      </Suspense>
      {children}
    </>
  );
}
