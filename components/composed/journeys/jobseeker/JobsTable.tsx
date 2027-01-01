"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { payLine, whereLine } from "@/lib/jobs/row";
import { postedLine } from "@/lib/match-reason";
import type { Company } from "@/lib/types";
import { STAGE_TONES, STAGE_WORDS } from "@/lib/workspace/stage-words";

import { JobReasons } from "./JobReasons";
import { JobScore } from "./JobScore";

const COLUMNS = [
  { key: "job", label: "Job" },
  { key: "where", label: "Where", className: "hidden lg:table-cell" },
  { key: "why", label: "Why it fits", className: "hidden md:table-cell" },
  { key: "fit", label: "Fit" },
  { key: "stage", label: "Where it is", className: "hidden sm:table-cell" },
];

/** Rows in the order the server sent them. */
export function JobsTable({
  items,
  isSaved,
  searching,
}: {
  items: Company[];
  isSaved: (id: string) => boolean;
  /** The search that saves jobs is running, so its scores are first guesses. */
  searching: boolean;
}) {
  const router = useRouter();
  const rows = items.map((row) => {
    const where = whereLine(row);
    const pay = payLine(row);
    return {
      id: row.id,
      onOpen: () => router.push(`/companies/${row.id}`, { scroll: false }),
      cells: {
        job: (
          <div className="flex items-start gap-3">
            <CompanyLogo logoUrl={row.logo_url ?? null} seed={row.domain} size="sm" />
            <div className="min-w-0">
              <Link
                href={`/companies/${row.id}`}
                scroll={false}
                onClick={(event) => event.stopPropagation()}
                className="break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
              >
                {row.matched_role_title ?? "No opening listed"}
              </Link>
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                {[jobCompanyName(row), postedLine(row.matched_posted_text)]
                  .filter(Boolean)
                  .join(" · ")}
                {isSaved(row.id) ? <Badge>Saved</Badge> : null}
              </p>
              {where || pay ? (
                <p className="mt-1 text-xs text-ink lg:hidden">
                  {[where, pay].filter(Boolean).join(" · ")}
                </p>
              ) : null}
              <div className="mt-1 md:hidden">
                <JobReasons row={row} />
              </div>
            </div>
          </div>
        ),
        where: (
          <div className="max-w-48 break-words text-ink">
            {where ?? <span className="text-ink-muted">Not given</span>}
            {pay ? <span className="block text-xs text-ink-muted">{pay}</span> : null}
          </div>
        ),
        why: <JobReasons row={row} />,
        fit: <JobScore row={row} searching={searching} />,
        stage: <Badge tone={STAGE_TONES[row.stage]}>{STAGE_WORDS[row.stage]}</Badge>,
      },
    };
  });
  return <DataTable columns={COLUMNS} rows={rows} />;
}
