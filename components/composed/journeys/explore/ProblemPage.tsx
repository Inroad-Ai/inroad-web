"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import {
  useExploreProblem,
  type ExploreCompanyLink,
  type ExploreProblem,
} from "@/lib/data/explore";

import { CompanyRow } from "./CompanyRow";
import { useRememberVisit } from "./hooks";
import { Loaded } from "./industry";
import { SaveButton, Trail } from "./Trail";

function CompanyLink({ company }: { company: ExploreCompanyLink }) {
  const className = "mr-3 font-sans-semibold text-ink underline underline-offset-4";
  return company.external ? (
    <a href={company.href} target="_blank" rel="noreferrer noopener" className={className}>
      {company.name}
    </a>
  ) : (
    <Link href={company.href} className={className}>
      {company.name}
    </Link>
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
          />
        }
      />
      {problem.active ? null : (
        <Notice tone="neutral" boxed className="mb-6 max-w-2xl">
          No longer updated. Our newest read of this industry does not list this problem; what you
          see is from the last read that did.
        </Notice>
      )}

      <section className="mb-8">
        <h2 className="font-serif text-xl text-ink">Approaches</h2>
        {approaches.length ? (
          <ul className="mt-3 grid gap-4 md:grid-cols-3">
            {approaches.map((a) => (
              <li key={a.name} className="rounded-md border border-line p-4">
                <p className="font-sans-semibold text-ink">{a.name}</p>
                {a.how ? <p className="mt-2 text-sm text-ink">{a.how}</p> : null}
                {a.tradeoff ? (
                  <p className="mt-2 text-sm text-ink-muted">Trade-off: {a.tradeoff}</p>
                ) : null}
                {a.companies.length ? (
                  <p className="mt-3 text-sm">
                    {a.companies.map((c) => (
                      <CompanyLink key={c.key} company={c} />
                    ))}
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-ink-faint">No researched company yet</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            We have counted the companies for this problem but not compared how they solve it.
          </p>
        )}
      </section>

      <section className="mb-8">
        <h2 className="font-serif text-xl text-ink">Where software people fit</h2>
        {problem.softwareFit.length ? (
          <ul className="mt-3 space-y-2 text-sm text-ink">
            {problem.softwareFit.map((f) => (
              <li key={f.text}>
                <Claim claim={f} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">Unknown. We have not read enough roles yet.</p>
        )}
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">Companies</h2>
        {problem.researched.length ? (
          <ul className="mt-3 divide-y divide-line rounded-md border border-line">
            {problem.researched.map((c) => (
              <CompanyRow key={c.id} company={c} />
            ))}
          </ul>
        ) : problem.companies.length ? (
          <ul className="mt-3 divide-y divide-line rounded-md border border-line">
            {problem.companies.map((c) => (
              <li key={c.key} className="p-4">
                <CompanyLink company={c} />
                {c.line ? <p className="mt-1 text-sm text-ink-muted">{c.line}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">No company researched in full yet.</p>
        )}
      </section>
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
    <Loaded state={state} missing={<NoProblem slug={slug} />}>
      {(p) => <ProblemView slug={slug} problem={p} />}
    </Loaded>
  );
}

export function ProblemPage() {
  const params = useParams<{ industry: string; problem: string }>();
  return (
    <Screen what="this problem">
      <ProblemBody slug={params.industry} problemSlug={params.problem} />
    </Screen>
  );
}
