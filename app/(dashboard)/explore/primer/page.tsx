import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { EXPLORE_OPEN } from "@/lib/data/flags";
import { ExplorePrimer } from "@/components/composed/journeys/explore/ExplorePrimer";

export default function Page() {
  return (
    <NotOpenYet open={EXPLORE_OPEN} title="Primer">
      <ExplorePrimer industry="climate-tech" />
    </NotOpenYet>
  );
}
