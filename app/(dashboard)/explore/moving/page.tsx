import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { EXPLORE_OPEN } from "@/lib/data/flags";
import { ExploreMoving } from "@/components/composed/journeys/explore/ExploreMoving";

export default function Page() {
  return (
    <NotOpenYet open={EXPLORE_OPEN} title="Moving">
      <ExploreMoving industry="climate-tech" />
    </NotOpenYet>
  );
}
