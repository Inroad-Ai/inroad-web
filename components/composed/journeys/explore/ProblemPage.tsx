"use client";

import { useParams } from "next/navigation";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { Panel } from "@/components/ui/Panel";
import { usePagination } from "@/hooks/usePagination";
import {
  useExploreProblem,
  type ExploreApproach,
  type ExploreCompanyLink,
  type ExploreProblem,
} from "@/lib/data/explore";
import { CARDS_PAGE } from "@/lib/list-page";

import { CompanyRow } from "./CompanyRow";
import { useRememberVisit } from "./hooks";
import { Loaded, type PageName } from "./industry";
import { ProblemCompany } from "./ProblemCompany";
import { ProblemSoftware } from "./ProblemSoftware";
import { SaveButton, Trail } from "./Trail";

const PAGE: PageName = { title: "Problem", icon: "target" };

function NoProblem({ slug }: { slug: string }) {
  return (
    <>
      <Trail crumbs={[{ label: "Industry", href: `/explore/${slug}` }, { label: "Problem" }]} />
      <EmptyBlock
        title="Pick a problem to read"
        action={
          <Button href={`/explore/${slug}`} size="sm">
            See all problems
          </Button>
        }
      >
        This link does not open one. The industry page lists every problem we have read.
      </EmptyBlock>
    </>
  );
}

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

function ProblemView({ slug, problem }: { slug: string; problem: ExploreProblem }) {
  const { approaches } = problem;
  const back = `/explore/${slug}/${problem.slug}`;
  const placed = new Set(approaches.flatMap((a) => a.companies.map((c) => c.key)));
  const others = problem.companies.filter((c) => !placed.has(c.key));
  return (
    <>
      <Trail
        crumbs={[
          { label: problem.industryName, href: `/explore/${slug}` },
          { label: problem.title },
        ]}
      />
      <RecordPage
        title={problem.title}
        icon="target"
        info="The companies that say they work on this, and how each of them does it."
        headline={`${problem.companyCount} ${problem.companyCount === 1 ? "company says it works" : "companies say they work"} on this`}
        advice={problem.summary}
        actions={
          <SaveButton
            item={{
              id: `problem:${slug}:${problem.slug}`,
              kind: "Problem",
              label: problem.title,
              href: back,
            }}
            follow
          />
        }
      >
        {problem.active ? null : (
          <Notice tone="neutral" boxed>
            No longer updated. Our newest read of this industry does not list this problem; what you
            see is from the last read that did.
          </Notice>
        )}
        {approaches.length ? (
          <section
            aria-label="Approaches"
            className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3"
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
      </RecordPage>
    </>
  );
}

function ProblemBody({ slug, problemSlug }: { slug: string; problemSlug: string }) {
  const state = useExploreProblem(slug, problemSlug);
  const problem = state.status === "ready" ? state.data : null;
  useRememberVisit(
    problem
      ? {
          href: `/explore/${slug}/${problemSlug}`,
          label: `${problem.industryName}: ${problem.title}`,
        }
      : null,
  );
  return (
    <Loaded state={state} page={PAGE} what="this problem" missing={<NoProblem slug={slug} />}>
      {(p) => <ProblemView slug={slug} problem={p} />}
    </Loaded>
  );
}

export function ProblemPage() {
  const params = useParams<{ industry: string; problem: string }>();
  return (
    <Screen>
      <ProblemBody slug={params.industry} problemSlug={params.problem} />
    </Screen>
  );
}
