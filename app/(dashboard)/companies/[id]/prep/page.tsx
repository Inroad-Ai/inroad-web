import { notFound } from "next/navigation";

import { FEATURES } from "@/lib/features";
import { PrepPage } from "@/components/composed/journeys/jobseeker/PrepPage";

export default async function CompanyPrepRoute({ params }: { params: Promise<{ id: string }> }) {
  if (!FEATURES.prep) notFound();
  const { id } = await params;
  return <PrepPage id={id} />;
}
