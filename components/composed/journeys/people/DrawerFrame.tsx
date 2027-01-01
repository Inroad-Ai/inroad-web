import type { ReactNode } from "react";

import { PanelFrame } from "@/components/ui/SidePanel";

/** The person panel: the shared panel frame, with the parts of a person one under the other. */
export function DrawerFrame({
  children,
  ...frame
}: {
  title: string;
  sub?: ReactNode;
  /** The face or logo before the title. */
  lead?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PanelFrame {...frame}>
      <div className="grid auto-rows-max grid-cols-1 content-start gap-4">{children}</div>
    </PanelFrame>
  );
}
