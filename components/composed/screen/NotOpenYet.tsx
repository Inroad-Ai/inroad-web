"use client";

import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { MOCK_MODE } from "@/lib/mock/config";

/** Screens with no backend yet: sample data in mock mode, an honest note against the real API. */
export function NotOpenYet({
  title,
  children,
  open = MOCK_MODE,
}: {
  title: string;
  children: ReactNode;
  /** Opens the screen against the real API once its data is live. */
  open?: boolean;
}) {
  if (open) return <>{children}</>;
  return (
    <div>
      <PageTitle title={title} sub="" />
      <EmptyBlock title="This area is not open yet">
        We are still building it. Nothing is lost, and it will appear here when it opens.
      </EmptyBlock>
    </div>
  );
}
