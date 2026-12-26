"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Av } from "@/components/ui/kit";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { ago } from "@/lib/workspace/dates";
import {
  useExploreProblem,
  type ExploreCompanyLink,
  type ExploreProblem,
} from "@/lib/data/explore";

import { CompanyRow } from "./CompanyRow";
import { useRememberVisit } from "./hooks";
import { Loaded } from "./industry";
import { SaveButton, Trail } from "./Trail";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

/** One company under an approach: a letter mark, its name and line, and Save. */
function CompanyItem({
  company,
  n,
  back,
}: {
  company: ExploreCompanyLink;
  n: number;
  back: string;
}) {
  const nameClass = "font-sans-semibold text-ink hover:underline hover:underline-offset-4";
  return (
    <li className="flex items-start gap-3 py-3">
      <Av i={initials(company.name)} c={(n % 6) + 1} size="xs" />
      <div className="min-w-0 flex-1">
        {!company.href ? (
          <p className="font-sans-semibold text-ink">{company.name}</p>
        ) : company.external ? (
          <a href={company.href} target="_blank" rel="noreferrer noopener" className={nameClass}>
            {company.name}
          </a>
        ) : (
          <Link href={company.href} className={nameClass}>
            {company.name}
          </Link>
        )}
        {company.line ? (
          <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">{company.line}</p>
        ) : null}
      </div>
      <SaveButton
        size="xs"
        item={{
          id: `company:${company.key}`,
          kind: "Company",
          label: company.name,
          href: back,
        }}
      />
    </li>
  );
}

function NoProblem({ slug }: { slug: string }) {
  return (
    <div>
      <Trail crumbs={[{ label: "Industry", href: `/explore/${slug}` }, { label: "Problem" }]} />
      <EmptyBlock
        title="We do not have that problem"
        action={
          <Button href={`/explore/${slug}`} variant="quiet" size="sm">
            Back to the industry
          </Button>
        }
      >
        Pick one of the problems listed for this industry.
      </EmptyBlock>
    </div>
  );
}

function ProblemView({ slug, problem }: { slug: string; problem: ExploreProblem }) {
  const approaches = problem.approaches;
  const back = `/explore/${slug}/${problem.slug}`;
  const placed = new Set(approaches.flatMap((a) => a.companies.map((c) => c.key)));
  const others = problem.companies.filter((c) => !placed.has(c.key));
  return (
    <div>
      <Trail
        crumbs={[
          { label: problem.industryName, href: `/explore/${slug}` },
          { label: problem.title },
        ]}
      />
      <PageTitle
        title={problem.title}
        sub={`${problem.companyCount} companies say they work on this. ${problem.summary}`}
        actions={
          <SaveButton
            item={{
              id: `problem:${slug}:${problem.slug}`,
              kind: "Problem",
              label: problem.title,
              href: `/explore/${slug}/${problem.slug}`,
            }}
            follow
          />
        }
      />
      {problem.active ? null : (
        <Notice tone="neutral" boxed className="mb-6 max-w-2xl">
          No longer updated. Our newest read of this industry does not list this problem; what you
          see is from the last read that did.
        </Notice>
      )}

      {approaches.length ? (
        <section aria-label="Approaches" className="mb-8">
          <ol className="grid gap-x-6 gap-y-6 md:grid-cols-2 xl:grid-cols-3">
            {approaches.map((a) => (
              <li key={a.name} className="min-w-0">
                <div className="flex items-baseline justify-between gap-3 border-b border-line-strong pb-2">
                  <h2 className="text-sm font-sans-semibold text-ink-muted">{a.name}</h2>
                  <span className="text-xs text-ink-muted">{a.companies.length}</span>
                </div>
                {a.how ? <p className="mt-2 text-sm text-ink">{a.how}</p> : null}
                {a.tradeoff ? (
                  <p className="mt-1 text-xs text-ink-muted">Trade-off: {a.tradeoff}</p>
                ) : null}
                <ul className="divide-y divide-line">
                  {a.companies.map((c, n) => (
                    <CompanyItem key={c.key} company={c} n={n} back={back} />
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <p className="mb-8 text-sm text-ink-muted">
          We have counted the companies for this problem but not compared how they solve it.
        </p>
      )}

      <section className="mb-8 rounded-md border border-line bg-surface-raised p-4">
        <h2 className="text-sm font-sans-semibold text-ink-muted">Where software people fit</h2>
        {problem.softwareFit.length ? (
          <>
            <ul className="mt-3 space-y-2 text-sm text-ink">
              {problem.softwareFit.map((f) => (
                <li key={f.text}>
                  <Claim claim={f} />
                </li>
              ))}
            </ul>
            {problem.softwareRoles.length ? (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {problem.softwareRoles.map((r) => (
                  <li
                    key={`${r.companyName}-${r.title}`}
                    className="flex flex-col rounded-md border border-line bg-surface p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-sans-semibold text-ink">{r.title}</p>
                      <Badge>Software</Badge>
                    </div>
                    <p className="mt-1 text-sm text-ink">{r.companyName}</p>
                    <p className="mt-1 text-xs text-ink-faint">
                      Seen on its job board {ago(r.daysAgo)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      {r.postingUrl ? (
                        <a
                          href={r.postingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-sans-semibold text-ink underline underline-offset-4"
                        >
                          Open posting
                        </a>
                      ) : null}
                      {r.companyHref ? (
                        <a
                          href={r.companyHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ink-muted underline underline-offset-4"
                        >
                          Company site
                        </a>
                      ) : null}
                      <Provenance kind="public" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            No company here posted a software role in the last 90 days.
          </p>
        )}
        <p className="mt-3 text-xs text-ink-muted">
          From hiring posts on the companies&apos; own job boards.
        </p>
      </section>

      {problem.researched.length ? (
        <section>
          <h2 className="text-sm font-sans-semibold text-ink-muted">Researched in full</h2>
          <ul className="mt-2 divide-y divide-line rounded-md border border-line">
            {problem.researched.map((c) => (
              <CompanyRow key={c.id} company={c} />
            ))}
          </ul>
        </section>
      ) : others.length ? (
        <section>
          <h2 className="border-b border-line-strong pb-2 text-sm font-sans-semibold text-ink-muted">
            {approaches.length ? "Other companies working on this" : "Companies working on this"}
          </h2>
          <ul className="grid gap-x-6 divide-y divide-line md:grid-cols-2 md:divide-y-0">
            {others.map((c, n) => (
              <CompanyItem key={c.key} company={c} n={n} back={back} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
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
    <Loaded state={state} what="this problem" missing={<NoProblem slug={slug} />}>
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
