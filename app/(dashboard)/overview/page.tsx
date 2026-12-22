import { Suspense } from "react";

import { HomePage } from "@/components/composed/journeys/HomePage";

export default function Page() {
  return (
    <Suspense>
      <HomePage />
    </Suspense>
  );
}
