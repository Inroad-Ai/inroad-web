import { Button } from "@/components/ui/Button";
import { EmptyBlock } from "@/components/composed/screen/Screen";

export function NothingRunning() {
  return (
    <EmptyBlock
      title="Nothing is running"
      action={
        <Button href="/overview" size="sm" variant="quiet">
          Go to Home
        </Button>
      }
    >
      Searches show here while they work.
    </EmptyBlock>
  );
}
