import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { ExploreMoving } from "@/components/composed/journeys/explore/ExploreMoving";

export default function Page() {
  return (
    <NotOpenYet title="Moving">
      <ExploreMoving industry="climate-tech" />
    </NotOpenYet>
  );
}
