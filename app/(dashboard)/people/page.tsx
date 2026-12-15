import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { ExplorePeople } from "@/components/composed/journeys/explore/ExplorePeople";

export default function Page() {
  return (
    <NotOpenYet title="People">
      <ExplorePeople industry="climate-tech" />
    </NotOpenYet>
  );
}
