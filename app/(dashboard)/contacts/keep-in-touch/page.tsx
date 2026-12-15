import { NotOpenYet } from "@/components/composed/screen/NotOpenYet";
import { KeepInTouchPage } from "@/components/composed/journeys/people/KeepInTouchPage";

export default function Page() {
  return (
    <NotOpenYet title="Keep in touch">
      <KeepInTouchPage />
    </NotOpenYet>
  );
}
