import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { ExplorePrimer } from "@/components/composed/journeys/explore/ExplorePrimer";

export default function Page() {
  return (
    <NotOpenYet title="Primer">
      <ExplorePrimer industry="climate-tech" />
    </NotOpenYet>
  );
}
