import { Suspense } from "react";

import { LiveExplore } from "@/components/composed/journeys/explore/LiveExplore";

export default function Page() {
  return (
    <Suspense>
      <LiveExplore />
    </Suspense>
  );
}
