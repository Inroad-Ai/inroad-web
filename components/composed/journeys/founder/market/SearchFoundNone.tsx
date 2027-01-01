import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";

/** One search is picked and it found nothing of this kind; the others may have. */
export function SearchFoundNone({ showAll }: { showAll?: () => void }) {
  return (
    <EmptyBlock
      title="This search found none"
      action={
        <Button size="sm" variant="quiet" onClick={showAll}>
          Show all searches
        </Button>
      }
    >
      Pick All searches under Show to see what every search found.
    </EmptyBlock>
  );
}
