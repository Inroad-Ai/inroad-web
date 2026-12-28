"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { companyDisplayName } from "@/lib/company-brief";
import { listDate } from "@/lib/founder/customers";
import { mainReason, postedLine } from "@/lib/match-reason";
import type { Company } from "@/lib/types";
import { STAGE_TONES, STAGE_WORDS } from "@/lib/workspace/stage-words";

const COLUMNS = [
  { key: "job", label: "Job" },
  { key: "why", label: "Why it fits", className: "hidden md:table-cell" },
  { key: "fit", label: "Fit" },
  { key: "open", label: "Open roles", className: "hidden whitespace-nowrap lg:table-cell" },
  { key: "stage", label: "Where it is" },
  { key: "updated", label: "Updated", className: "hidden whitespace-nowrap lg:table-cell" },
];

function whyText(row: Company): string {
  return (
    mainReason(row.fit_reasons) ??
    row.profile?.what_it_does ??
    row.homepage_description ??
    "Not read yet"
  );
}

function openRoles(row: Company): string {
  if (row.open_roles != null) return `${row.open_roles} open`;
  return row.is_hiring ? "Hiring" : "None listed";
}

/** Rows in the order the server sent them. */
export function JobsTable({
  items,
  isSaved,
}: {
  items: Company[];
  isSaved: (id: string) => boolean;
}) {
  const router = useRouter();
  const rows = items.map((row) => ({
    id: row.id,
    onOpen: () => router.push(`/companies/${row.id}`, { scroll: false }),
    cells: {
      job: (
        <div className="flex items-center gap-3">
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
            <p className="flex items-center gap-2 text-xs text-ink-muted">
              {[companyDisplayName(row), postedLine(row.matched_posted_text)]
                .filter(Boolean)
                .join(" · ")}
              {isSaved(row.id) ? <Badge>Saved</Badge> : null}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-ink md:hidden">{whyText(row)}</p>
          </div>
        </div>
      ),
      why: <p className="line-clamp-2 max-w-md text-ink">{whyText(row)}</p>,
      fit: (
        <span className="whitespace-nowrap tabular-nums text-ink">
          {row.fit_score == null ? "Not scored" : `${row.fit_score} of 100`}
        </span>
      ),
      open: <span className="text-ink-muted">{openRoles(row)}</span>,
      stage: <Badge tone={STAGE_TONES[row.stage]}>{STAGE_WORDS[row.stage]}</Badge>,
      updated: <span className="text-ink-muted">{listDate(row.updated_at) ?? ""}</span>,
    },
  }));
  return <DataTable columns={COLUMNS} rows={rows} />;
}
