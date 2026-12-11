import { Suspense } from "react";

import { WritePage } from "@/components/composed/journeys/messages/WritePage";

export default function Page() {
  return (
    <Suspense>
      <WritePage />
    </Suspense>
  );
}
