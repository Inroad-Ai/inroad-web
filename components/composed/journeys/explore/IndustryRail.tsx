import type { ReactNode } from "react";

import { StepRail } from "@/components/ui/StepRail";
import type { PartId, PartStep } from "@/lib/explore/industry-steps";

export const partId = (id: string) => `industry-${id}`;

const ICON: Record<PartId, string> = {
  companies: "building",
  parts: "layers",
  news: "trend",
  people: "users",
  problems: "target",
  primer: "book",
  communities: "globe",
};

/** Everything found about an industry: the numbered parts beside what each one found. A part
 * opens its place in the results. */
export function IndustryRail({ parts, children }: { parts: PartStep[]; children: ReactNode }) {
  return (
    <div className="measured min-w-0">
      {/* Not a grid until the parts are beside the results, or they could not stay in sight. */}
      <div className="min-w-0 split:grid split:grid-cols-[14.5rem_minmax(0,1fr)] split:gap-6">
        <StepRail
          label="What we find"
          idOf={partId}
          steps={parts.map((part) => ({ ...part, icon: ICON[part.id] }))}
        />
        <div className="grid min-w-0 grid-cols-1 gap-8 pt-3 split:pt-0">{children}</div>
      </div>
    </div>
  );
}
