"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { industryBySlug } from "@/lib/workspace/fixtures/explore";
import { companyById } from "@/lib/workspace/fixtures";

import { CompanyRow } from "./CompanyRow";
import { useRememberVisit } from "./hooks";
import { UnknownIndustry } from "./industry";
import { SaveButton, Trail } from "./Trail";

function ProblemBody({ slug, problemSlug }: { slug: string; problemSlug: string }) {
  const industry = industryBySlug(slug);
  const problem = industry?.problems.find((p) => p.slug === problemSlug);
  useRememberVisit(
    industry && problem
      ? { href: `/explore/${slug}/${problemSlug}`, label: `${industry.name}: ${problem.title}` }
      : null,
  );

  if (!industry) return <UnknownIndustry />;
  if (!problem) {
    return (
      <div>
        <Trail
          crumbs={[{ label: industry.name, href: `/explore/${slug}` }, { label: "Problem" }]}
        />
        <EmptyBlock
          title="We do not have that problem"
          action={
            <Button href={`/explore/${slug}`} variant="quiet" size="sm">
              Back to {industry.name}
            </Button>
          }
        >
          Pick one of the problems listed for this industry.
        </EmptyBlock>
      </div>
    );
  }

  const researched = problem.companyIds.map(companyById).filter((c) => c !== undefined);
  const approaches = problem.approaches ?? [];

  return (
    <div>
      <Trail
        crumbs={[{ label: industry.name, href: `/explore/${slug}` }, { label: problem.title }]}
      />
      <PageTitle
        title={problem.title}
        sub={`${problem.companyCount} companies say they work on this. ${problem.summary}`}
        actions={
          <SaveButton
            item={{
              id: `problem:${slug}:${problemSlug}`,
              kind: "Problem",
              label: problem.title,
              href: `/explore/${slug}/${problemSlug}`,
            }}
          />
        }
      />

      <section className="mb-8">
        <h2 className="font-serif text-xl text-ink">Approaches</h2>
        {approaches.length ? (
          <ul className="mt-3 grid gap-4 md:grid-cols-3">
            {approaches.map((a) => (
              <li key={a.name} className="rounded-md border border-line p-4">
                <p className="font-sans-semibold text-ink">{a.name}</p>
                <p className="mt-2 text-sm text-ink">{a.how}</p>
                <p className="mt-2 text-sm text-ink-muted">Trade-off: {a.tradeoff}</p>
                {a.companyIds.length ? (
                  <p className="mt-3 text-sm">
                    {a.companyIds.map((id) => {
                      const c = companyById(id);
                      return c ? (
                        <Link
                          key={id}
                          href={`/companies/${id}`}
                          className="mr-3 font-sans-semibold text-ink underline underline-offset-4"
                        >
                          {c.name}
                        </Link>
                      ) : null;
                    })}
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-ink-faint">No researched company yet</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <EmptyBlock
              title="Approaches are not read yet"
              action={
                <Button href="/explore/climate-tech/grid-storage" variant="quiet" size="sm">
                  See a fully read problem
                </Button>
              }
            >
              We have counted the companies for this problem but not compared how they solve it.
            </EmptyBlock>
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="font-serif text-xl text-ink">Where software people fit</h2>
        {problem.softwareFit?.length ? (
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
        <h2 className="font-serif text-xl text-ink">Companies we researched</h2>
        {researched.length ? (
          <ul className="mt-3 divide-y divide-line rounded-md border border-line">
            {researched.map((c) => (
              <CompanyRow key={c.id} company={c} />
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <EmptyBlock
              title="No company researched in full yet"
              action={
                <Button href="/explore/climate-tech/grid-storage" variant="quiet" size="sm">
                  Open grid storage
                </Button>
              }
            >
              Fully researched companies are in climate tech for now.
            </EmptyBlock>
          </div>
        )}
      </section>
    </div>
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
