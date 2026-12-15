import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";

/** Explore and Meet People finish onboarding but have no live experience yet. */
export function ExploreNotOpen() {
  return (
    <Screen what="Explore">
      <EmptyBlock
        title="Not open yet"
        action={
          <Button href="/overview" variant="quiet" size="sm">
            Back to Today
          </Button>
        }
      >
        Exploring an industry opens later. Your answers are saved, and job seeker and founder goals
        work today.
      </EmptyBlock>
    </Screen>
  );
}
