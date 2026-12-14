import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { IndustryPage } from "@/components/composed/journeys/explore/IndustryPage";

export default function Page() {
  return (
    <NotOpenYet title="Industry">
      <IndustryPage />
    </NotOpenYet>
  );
}
