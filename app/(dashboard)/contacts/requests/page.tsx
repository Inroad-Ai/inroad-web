import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { RequestsPage } from "@/components/composed/journeys/people/RequestsPage";

export default function Page() {
  return (
    <NotOpenYet title="Requests">
      <RequestsPage />
    </NotOpenYet>
  );
}
