import Link from "next/link";

import { ResultCard } from "@/components/composed/live-search/ResultCard";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { fitReasons, isEarlyScore, payLine, scoreTone, whereParts } from "@/lib/jobs/row";
import { postedLine } from "@/lib/match-reason";
import type { Company } from "@/lib/types";

/** One job of a person's first search, in the card every pipeline uses. */
export function JobFound({ row, searching }: { row: Company; searching: boolean }) {
  const href = `/companies/${row.id}`;
  const early = isEarlyScore(row, searching);
  const score = row.fit_score;
  const [reason, second] = fitReasons(row);
  return (
    <ResultCard
      lead={<CompanyLogo logoUrl={row.logo_url ?? null} seed={row.domain} size="md" />}
      title={
        <Link href={href} className="underline-offset-4 hover:underline">
          {row.matched_role_title ?? "No opening listed"}
        </Link>
      }
      sub={[jobCompanyName(row), ...whereParts(row), payLine(row)].filter(Boolean).join(" · ")}
      badge={score == null ? null : { label: `${score} of 100`, tone: scoreTone(score, early) }}
      // Until its company is read, the other reason it fits says more than nothing.
      line={row.profile?.what_it_does ?? second ?? row.homepage_description}
      reason={reason}
      warning={row.match_facts?.gap}
      note={early ? "Early score, it can change" : postedLine(row.matched_posted_text)}
      action={
        <Button href={href} size="sm" variant="quiet">
          Open job
        </Button>
      }
    />
  );
}
