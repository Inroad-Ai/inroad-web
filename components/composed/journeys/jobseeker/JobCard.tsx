import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ItemCard } from "@/components/ui/ItemCard";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { payLine, whereLine } from "@/lib/jobs/row";
import type { Company } from "@/lib/types";

import { JobReasons } from "./JobReasons";
import { JobScore } from "./JobScore";

/** One job a search found: what it is, why it fits and the way to open it. */
export function JobCard({
  row,
  searching,
  note,
  best = false,
}: {
  row: Company;
  searching: boolean;
  /** What to know about it now, beside the button. */
  note?: ReactNode;
  best?: boolean;
}) {
  const href = `/companies/${row.id}`;
  return (
    <ItemCard
      tone={best ? "accent" : "plain"}
      lead={<CompanyLogo logoUrl={row.logo_url ?? null} seed={row.domain} size="md" />}
      title={
        <Link href={href} className="underline-offset-4 hover:underline">
          {row.matched_role_title ?? "No opening listed"}
        </Link>
      }
      sub={[jobCompanyName(row), whereLine(row), payLine(row)].filter(Boolean).join(" · ")}
      corner={
        row.fit_score == null ? null : (
          <span className="max-w-28 shrink-0 text-right text-sm">
            <JobScore row={row} searching={searching} />
          </span>
        )
      }
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 text-xs text-ink-muted">{note}</span>
          <Button href={href} size="sm" variant={best ? undefined : "quiet"}>
            Open job
          </Button>
        </div>
      }
    >
      <div className="mt-3">
        <JobReasons row={row} ticked />
      </div>
    </ItemCard>
  );
}
