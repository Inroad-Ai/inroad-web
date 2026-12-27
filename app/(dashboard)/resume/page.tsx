import { Suspense } from "react";

import { ResumePage } from "@/components/composed/journeys/jobseeker/ResumePage";

export default function ResumeRoute() {
  return (
    <Suspense>
      <ResumePage />
    </Suspense>
  );
}
