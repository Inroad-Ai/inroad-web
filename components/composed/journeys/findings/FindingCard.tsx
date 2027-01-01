import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import type { SeenFinding } from "@/lib/journeys/research";

import { FindingActions } from "./FindingActions";
import { FindingMark } from "./FindingMark";

export const findingHref = (id: string) => `/findings?open=${encodeURIComponent(id)}`;

/** One result on Home: who or what it is, why it matters and what to do with it. The name
 * opens it on the results page. */
export function FindingCard({ finding }: { finding: SeenFinding }) {
  const about = finding.role || finding.industry;
  return (
    <li className="flex min-w-0 md:last:odd:col-span-2 animate-fade-up flex-col rounded-card border border-line bg-surface p-4 text-sm transition-colors duration-fast hover:border-accent-line">
      <div className="flex items-start gap-3">
        <FindingMark finding={finding} />
        <div className="min-w-0 flex-1">
          <Link
            href={findingHref(finding.id)}
            className="line-clamp-2 break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
          >
            {finding.name}
          </Link>
          {about ? <p className="truncate text-ink-muted">{about}</p> : null}
        </div>
        {finding.fresh ? <Badge tone="success">New</Badge> : null}
      </div>
      <p className="mb-3 mt-2 line-clamp-2 break-words text-ink">{finding.detail}</p>
      <div className="mt-auto">
        <FindingActions finding={finding} short />
      </div>
    </li>
  );
}
