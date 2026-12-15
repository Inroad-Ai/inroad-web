import { ExploreNotOpen } from "@/components/composed/journeys/explore/ExploreNotOpen";
import { dataSource } from "@/lib/data/flags";
import { SavedPage } from "@/components/composed/journeys/explore/SavedPage";

export default function Page() {
  // The sample industries are test-mode data; Explore is not open in live mode yet.
  if (dataSource("ask") === "live") return <ExploreNotOpen />;
  return <SavedPage />;
}
