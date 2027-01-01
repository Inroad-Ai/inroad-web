import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";

/** The address is of someone who is not on the list, with the way back to those who are. */
export function PersonGone({ href, label }: { href: string; label: string }) {
  return (
    <EmptyBlock
      title="This person is not on your list"
      action={
        <Button href={href} variant="quiet" size="sm">
          {label}
        </Button>
      }
    >
      They may have been removed, or belong to another goal. Pick someone from the list to carry on.
    </EmptyBlock>
  );
}
