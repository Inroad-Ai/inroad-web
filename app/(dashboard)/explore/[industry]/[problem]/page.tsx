import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { ProblemPage } from "@/components/composed/journeys/explore/ProblemPage";

export default function Page() {
  return (
    <NotOpenYet title="Problem">
      <ProblemPage />
    </NotOpenYet>
  );
}
