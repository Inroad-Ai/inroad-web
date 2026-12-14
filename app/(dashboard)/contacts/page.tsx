import { Suspense } from "react";
import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";

import { ByJourney } from "@/components/composed/journeys/hosts/ByJourney";
import { FounderPeople } from "@/components/composed/journeys/founder/FounderPeople";
import { PeoplePage } from "@/components/composed/journeys/people/PeoplePage";

export default function ContactsPage() {
  return (
    <Suspense>
      <ByJourney
        views={{
          founder: (
            <NotOpenYet title="People">
              <FounderPeople />
            </NotOpenYet>
          ),
          job_seeker: <PeoplePage />,
          explore: <PeoplePage />,
          meet_people: <PeoplePage />,
        }}
      />
    </Suspense>
  );
}
