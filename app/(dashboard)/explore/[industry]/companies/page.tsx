import { notFound } from "next/navigation";

import { ExploreMarketCompanies } from "@/components/composed/journeys/explore/ExploreMarketCompanies";
import { FEATURES } from "@/lib/features";

export default function Page() {
  if (!FEATURES.exploreRedesign) notFound();
  return <ExploreMarketCompanies />;
}
