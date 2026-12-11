"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { INDUSTRIES, matchIndustry } from "@/lib/workspace/fixtures/explore";
import { useGoals } from "@/lib/workspace/goals";

import { useLastVisited, useSaved } from "./hooks";
import { Trail } from "./Trail";

function ExploreHomeBody() {
  const router = useRouter();
  const last = useLastVisited();
  const { hasGoal } = useGoals();
  const { counts } = useSaved();
  const [text, setText] = useState("");
  const [miss, setMiss] = useState<string | null>(null);

  return (
    <div>
      <PageTitle
        title="What do you want to understand?"
        sub="Name an industry, a problem or a technology. We open the closest match."
      />

      <form
        className="mb-6 flex max-w-2xl flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const hit = matchIndustry(text);
          if (hit) router.push(`/explore/${hit.slug}`);
          else setMiss(text.trim() || "nothing");
        }}
      >
        <label htmlFor="explore-q" className="sr-only">
          What do you want to understand
        </label>
        <Input
          id="explore-q"
          className="min-w-0 flex-1"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setMiss(null);
          }}
          placeholder="For example: batteries, grid storage, clinics"
        />
        <Button type="submit">Find</Button>
      </form>
      {miss ? (
        <Notice tone="neutral" boxed className="mb-6 max-w-2xl">
          {miss === "nothing"
            ? "Type a word first, or pick one of the six industries below."
            : `No industry matches "${miss}" yet. Pick one of the six industries below.`}
        </Notice>
      ) : null}

      <section className="mb-8">
        <h2 className="font-serif text-xl text-ink">Continue where you left off</h2>
        {last ? (
          <p className="mt-2 text-sm">
            <Link
              href={last.href}
              className="font-sans-semibold text-ink underline underline-offset-4"
            >
              {last.label}
            </Link>
          </p>
        ) : (
          <div className="mt-2">
            <EmptyBlock title="Nothing opened yet">
              Open an industry below. Your last page shows here next time.
            </EmptyBlock>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink">Six industries</h2>
        <ul className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {INDUSTRIES.map((i) => {
            const total = i.subAreas.reduce((n, a) => n + a.companies, 0);
            return (
              <li key={i.slug} className="rounded-md border border-line p-4">
                <Link
                  href={`/explore/${i.slug}`}
                  className="font-serif text-lg text-ink underline underline-offset-4"
                >
                  {i.name}
                </Link>
                <p className="mt-1 text-sm text-ink-muted">{i.blurb}</p>
                <p className="mt-3 text-xs text-ink-faint">
                  {i.subAreas.length} sub-areas, {total} companies
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  {i.subAreas.map((a) => `${a.name} (${a.companies})`).join(", ")}
                </p>
              </li>
            );
          })}
        </ul>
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
