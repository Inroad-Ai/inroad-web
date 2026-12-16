import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { SavedPage } from "@/components/composed/journeys/explore/SavedPage";

export default function Page() {
  return (
    <NotOpenYet title="Saved">
      <SavedPage />
    </NotOpenYet>
  );
}
