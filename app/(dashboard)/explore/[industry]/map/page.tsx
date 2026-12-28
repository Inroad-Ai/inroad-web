import { notFound } from "next/navigation";

import { ExploreMarketMap } from "@/components/composed/journeys/explore/ExploreMarketMap";
import { FEATURES } from "@/lib/features";

export default function Page() {
  if (!FEATURES.exploreRedesign) notFound();
  return <ExploreMarketMap />;
}
