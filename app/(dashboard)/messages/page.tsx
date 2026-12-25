import { Suspense } from "react";

import { MessagesPage } from "@/components/composed/journeys/messages/MessagesPage";

export default function Page() {
  return (
    <Suspense>
      <MessagesPage />
    </Suspense>
  );
}
