import { Suspense } from "react";

import { PersonDrawer } from "@/components/composed/journeys/people/PersonDrawer";

export default function PersonRoute() {
  return (
    <Suspense>
      <PersonDrawer />
    </Suspense>
  );
}
