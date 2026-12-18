import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { EXPLORE_OPEN } from "@/lib/data/flags";
import { IndustryPage } from "@/components/composed/journeys/explore/IndustryPage";

export default function Page() {
  return (
    <NotOpenYet open={EXPLORE_OPEN} title="Industry">
      <IndustryPage />
    </NotOpenYet>
  );
}
