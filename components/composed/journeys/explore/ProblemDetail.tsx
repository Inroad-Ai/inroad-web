"use client";

import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { Panel } from "@/components/ui/Panel";
import { usePagination } from "@/hooks/usePagination";
import type { ExploreApproach, ExploreCompanyLink, ExploreProblem } from "@/lib/data/explore";
import { CARDS_PAGE } from "@/lib/list-page";

import { CompanyRow } from "./CompanyRow";
import { ProblemCompany } from "./ProblemCompany";
import { ProblemSoftware } from "./ProblemSoftware";

function Approach({ approach, back }: { approach: ExploreApproach; back: string }) {
  return (
    <Panel
      title={approach.name}
      action={<span className="text-xs text-ink-muted">{approach.companies.length}</span>}
    >
      {approach.how ? <p className="text-sm text-ink">{approach.how}</p> : null}
      {approach.tradeoff ? (
        <p className="mt-1 text-xs text-ink-muted">Trade-off: {approach.tradeoff}</p>
      ) : null}
      <ul className="mt-2">
        {approach.companies.map((c) => (
          <ProblemCompany key={c.key} company={c} back={back} />
        ))}
      </ul>
    </Panel>
  );
}

function OtherCompanies({
  title,
  companies,
  back,
}: {
  title: string;
  companies: readonly ExploreCompanyLink[];
  back: string;
}) {
  const pages = usePagination(companies, CARDS_PAGE);
  return (
    <Panel title={title}>
      <ul>
        {pages.pageItems.map((c) => (
          <ProblemCompany key={c.key} company={c} back={back} />
        ))}
      </ul>
      <Pagination {...pages} onChange={pages.setPage} />
    </Panel>
  );
}

/** How companies solve one problem, on its own page or in a side panel. */
export function ProblemDetail({
  slug,
  problem,
  narrow = false,
}: {
  slug: string;
  problem: ExploreProblem;
  /** In a side panel, where the approaches go under each other. */
  narrow?: boolean;
}) {
  const { approaches } = problem;
  const back = `/explore/${slug}/${problem.slug}`;
  const placed = new Set(approaches.flatMap((a) => a.companies.map((c) => c.key)));
  const others = problem.companies.filter((c) => !placed.has(c.key));
  return (
    <>
      {problem.active ? null : (
        <Notice tone="neutral" boxed>
          No longer updated. Our newest read of this industry does not list this problem; what you
          see is from the last read that did.
        </Notice>
      )}
      {approaches.length ? (
        <section
          aria-label="Approaches"
          className={`grid grid-cols-1 items-start gap-4 ${narrow ? "" : "md:grid-cols-2 xl:grid-cols-3"}`}
        >
          {approaches.map((a) => (
            <Approach key={a.name} approach={a} back={back} />
          ))}
        </section>
      ) : (
        <p className="text-sm text-ink-muted">
          We have counted the companies for this problem but not compared how they solve it.
        </p>
      )}
      <ProblemSoftware problem={problem} />
      {problem.researched.length ? (
        <Panel title="Researched in full">
          <ul className="divide-y divide-line">
            {problem.researched.map((c) => (
              <CompanyRow key={c.id} company={c} />
            ))}
          </ul>
        </Panel>
      ) : others.length ? (
        <OtherCompanies
          title={
            approaches.length ? "Other companies working on this" : "Companies working on this"
          }
          companies={others}
          back={back}
        />
      ) : null}
    </>
  );
}
