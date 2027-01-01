"use client";

import { useParams } from "next/navigation";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { useExploreProblem, type ExploreProblem } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { Loaded, type PageName } from "./industry";
import { ProblemDetail } from "./ProblemDetail";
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

function ProblemView({ slug, problem }: { slug: string; problem: ExploreProblem }) {
  const back = `/explore/${slug}/${problem.slug}`;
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
        <ProblemDetail slug={slug} problem={problem} />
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
