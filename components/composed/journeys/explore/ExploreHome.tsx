"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { askQuestion, useExploreIndustries } from "@/lib/data/explore";
import { useGoals } from "@/lib/workspace/goals";

import { useLastVisited, useSaved } from "./hooks";
import { Trail } from "./Trail";

function ExploreHomeBody() {
  const router = useRouter();
  const last = useLastVisited();
  const { hasGoal } = useGoals();
  const { counts } = useSaved();
  const industries = useExploreIndustries();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [miss, setMiss] = useState<{ asked: string; covered: string[] } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  return (
    <div>
      <PageTitle
        title="What do you want to understand?"
        sub="Name an industry, a problem or a technology. We open the closest match."
      />

      <form
        className="mb-6 flex max-w-2xl flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const asked = text.trim();
          setFailed(null);
          if (asked.length < 2) {
            setMiss({ asked: "", covered: [] });
            return;
          }
          setBusy(true);
          try {
            const answer = await askQuestion(asked);
            if ("href" in answer) router.push(answer.href);
            else setMiss({ asked, covered: answer.covered });
          } catch (caught) {
            setFailed(caught instanceof Error ? caught.message : "Something went wrong.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label htmlFor="explore-q" className="sr-only">
          What do you want to understand
        </label>
        <Input
          id="explore-q"
          className="min-w-0 flex-1"
          value={text}
          maxLength={300}
          onChange={(e) => {
            setText(e.target.value);
            setMiss(null);
          }}
          placeholder="For example: batteries, grid storage, clinics"
        />
        <Button type="submit" disabled={busy}>
          Find
        </Button>
      </form>
      {miss ? (
        <Notice tone="neutral" boxed className="mb-6 max-w-2xl">
          {miss.asked === ""
            ? "Type a few words first, or pick one of the industries below."
            : `We do not cover "${miss.asked}" yet. Pick one of the industries below.`}
        </Notice>
      ) : null}
      {failed ? (
        <Notice boxed className="mb-6 max-w-2xl">
          {failed}
        </Notice>
      ) : null}

      {last ? (
        <section className="mb-8">
          <h2 className="font-serif text-xl text-ink">Continue where you left off</h2>
          <p className="mt-2 text-sm">
            <Link
              href={last.href}
              className="font-sans-semibold text-ink underline underline-offset-4"
            >
              {last.label}
            </Link>
          </p>
        </section>
      ) : null}

      <section>
        <h2 className="font-serif text-xl text-ink">Industries</h2>
        {industries.status === "loading" ? (
          <Skeleton className="mt-3 h-48 rounded-md" />
        ) : industries.status === "error" ? (
          <Notice className="mt-3">{industries.message}</Notice>
        ) : industries.data.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            No industry is ready yet. Each one opens once we have read enough of its companies.
          </p>
        ) : (
          <ul className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {industries.data.map((i) => (
              <li key={i.slug} className="rounded-md border border-line p-4">
                <Link
                  href={`/explore/${i.slug}`}
                  className="font-serif text-lg text-ink underline underline-offset-4"
                >
                  {i.name}
                </Link>
                <p className="mt-1 text-sm text-ink-muted">{i.blurb}</p>
                <p className="mt-3 text-xs text-ink-faint">
                  {i.subAreas.length ? `${i.subAreas.length} sub-areas, ` : ""}
                  {i.companiesTotal} companies
                </p>
                {i.subAreas.length ? (
                  <p className="mt-1 text-sm text-ink-muted">
                    {i.subAreas.map((a) => `${a.name} (${a.companies})`).join(", ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 rounded-md bg-surface-raised px-4 py-3">
        {hasGoal ? (
          <p className="text-sm text-ink">
            You have {counts.total} saved.{" "}
            <Link href="/saved" className="font-sans-semibold underline underline-offset-4">
              Open saved
            </Link>
          </p>
        ) : (
          <p className="text-sm text-ink">
            No goal yet? Save what interests you as you go. When you are ready, turn it into a goal
            from{" "}
            <Link href="/saved" className="font-sans-semibold underline underline-offset-4">
              Saved
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
}

export function ExploreHome() {
  return (
    <Screen what="Explore">
      <Trail crumbs={[]} />
      <ExploreHomeBody />
    </Screen>
  );
}
