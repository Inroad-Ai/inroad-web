import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { EXPLORE_OPEN } from "@/lib/data/flags";
import { SavedPage } from "@/components/composed/journeys/explore/SavedPage";

export default function Page() {
  return (
    <NotOpenYet open={EXPLORE_OPEN} title="Saved">
      <SavedPage />
    </NotOpenYet>
  );
}
