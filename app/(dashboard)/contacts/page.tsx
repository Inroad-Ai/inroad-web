import { Suspense } from "react";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { FounderPeople } from "@/components/composed/journeys/founder/FounderPeople";
import { PeoplePage } from "@/components/composed/journeys/people/PeoplePage";

export default function ContactsPage() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: <FounderPeople />,
          job_seeker: <PeoplePage />,
          explore: <PeoplePage />,
          meet_people: <PeoplePage />,
        }}
      />
    </Suspense>
  );
}
