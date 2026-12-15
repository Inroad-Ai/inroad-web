import { ExploreNotOpen } from "@/components/composed/journeys/explore/ExploreNotOpen";
import { dataSource } from "@/lib/data/flags";
import { ExplorePeople } from "@/components/composed/journeys/explore/ExplorePeople";

export default function Page() {
  // The sample industries are test-mode data; Explore is not open in live mode yet.
  if (dataSource("ask") === "live") return <ExploreNotOpen />;
  return <ExplorePeople industry="climate-tech" />;
}
