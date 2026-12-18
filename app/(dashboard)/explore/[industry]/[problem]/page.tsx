import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { EXPLORE_OPEN } from "@/lib/data/flags";
import { ProblemPage } from "@/components/composed/journeys/explore/ProblemPage";

export default function Page() {
  return (
    <NotOpenYet open={EXPLORE_OPEN} title="Problem">
      <ProblemPage />
    </NotOpenYet>
  );
}
