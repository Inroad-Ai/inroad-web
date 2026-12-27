import { Suspense } from "react";

import { ProfileRoute } from "@/components/composed/journeys/meet/ProfileRoute";

export default function ProfilePage() {
  return (
    <Suspense>
      <ProfileRoute />
    </Suspense>
  );
}
