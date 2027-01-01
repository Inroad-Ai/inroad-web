import { Button } from "@/components/ui/Button";

import { EmptyBlock } from "./Screen";

/** The filters hide everything. Says the list is still there and brings it back. */
export function NoMatch({
  total,
  many,
  onClear,
}: {
  /** How many there are without the filters. */
  total: number;
  /** What they are, such as "companies" or "people". */
  many: string;
  onClear: () => void;
}) {
  return (
    <EmptyBlock
      title={`No ${many} match`}
      action={
        <Button size="sm" variant="quiet" onClick={onClear}>
          Clear filters
        </Button>
      }
    >
      {`All ${total} are still in your list. Try another word or fewer filters.`}
    </EmptyBlock>
  );
}
