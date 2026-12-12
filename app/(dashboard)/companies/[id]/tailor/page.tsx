import { notFound } from "next/navigation";

import { FEATURES } from "@/lib/features";
import { TailorPage } from "@/components/composed/journeys/jobseeker/TailorPage";

export default async function CompanyTailorRoute({ params }: { params: Promise<{ id: string }> }) {
  if (!FEATURES.tailor) notFound();
  const { id } = await params;
  return <TailorPage id={id} />;
}
