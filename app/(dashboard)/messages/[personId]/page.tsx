import { Suspense } from "react";

import { ThreadPage } from "@/components/composed/journeys/messages/ThreadPage";

export default function Page() {
  return (
    <Suspense>
      <ThreadPage />
    </Suspense>
  );
}
