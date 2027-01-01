import { Suspense } from "react";

import { FindingsPage } from "@/components/composed/journeys/findings/FindingsPage";

export default function FindingsRoute() {
  return (
    <Suspense>
      <FindingsPage />
    </Suspense>
  );
}
