import { Suspense } from "react";

import { CompanyDrawer } from "@/components/composed/journeys/company/CompanyDrawer";

export default async function CompanyRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense>
      <CompanyDrawer id={id} />
    </Suspense>
  );
}
