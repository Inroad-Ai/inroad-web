"use client";

import { Button } from "@/components/ui/Button";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";

/** A screen with no backend yet: an honest note. */
export function NotOpenYet({ title }: { title: string }) {
  return (
    <div>
      <PageTitle title={title} sub="" />
      <EmptyBlock
        title="This area is not open yet"
        action={
          <Button href="/overview" size="sm" variant="quiet">
            Go to Home
          </Button>
        }
      >
        We are still building it. Nothing is lost, and it will appear here when it opens.
      </EmptyBlock>
    </div>
  );
}
