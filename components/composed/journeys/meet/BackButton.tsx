import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";

/** Sits before the title in a page header. */
export function BackButton() {
  return (
    <Button
      href="/conversations"
      variant="quiet"
      size="sm"
      aria-label="Back to conversations"
      className="border-solid max-sm:h-11 max-sm:w-11"
      icon={
        <span className="rotate-180">
          <Ic n="arrow" />
        </span>
      }
    >
      <span className="max-sm:sr-only">Back</span>
    </Button>
  );
}
