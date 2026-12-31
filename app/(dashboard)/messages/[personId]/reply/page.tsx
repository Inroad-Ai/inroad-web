import { Suspense } from "react";

import { FounderReplyPage } from "@/components/composed/journeys/founder/FounderReplyPage";

export default function Page() {
  return (
    <Suspense>
      <FounderReplyPage />
    </Suspense>
  );
}
