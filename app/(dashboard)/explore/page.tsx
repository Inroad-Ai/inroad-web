import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { ExploreHome } from "@/components/composed/journeys/explore/ExploreHome";

export default function Page() {
  return (
    <NotOpenYet title="Explore">
      <ExploreHome />
    </NotOpenYet>
  );
}
