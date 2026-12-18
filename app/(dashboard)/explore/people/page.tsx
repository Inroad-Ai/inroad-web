import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { EXPLORE_OPEN } from "@/lib/data/flags";
import { ExplorePeople } from "@/components/composed/journeys/explore/ExplorePeople";

export default function Page() {
  return (
    <NotOpenYet open={EXPLORE_OPEN} title="People">
      <ExplorePeople industry="climate-tech" />
    </NotOpenYet>
  );
}
