import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { LivePeoplePage } from "@/components/composed/journeys/founder/live/LiveDiscoverPages";
import { PeoplePage } from "@/components/composed/journeys/people/PeoplePage";

export default function ContactsPage() {
  return (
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
  );
}
