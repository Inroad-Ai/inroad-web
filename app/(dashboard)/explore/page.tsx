import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { EXPLORE_OPEN } from "@/lib/data/flags";
import { ExploreHome } from "@/components/composed/journeys/explore/ExploreHome";

export default function Page() {
  return (
    <NotOpenYet open={EXPLORE_OPEN} title="Explore">
      <ExploreHome />
    </NotOpenYet>
  );
}
