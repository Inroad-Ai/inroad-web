"use client";

import Link from "next/link";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";

import { GoalMaker } from "./GoalMaker";
import { useSaved } from "./hooks";
import { Trail } from "./Trail";

const dateOf = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function SavedBody() {
  const { items, remove, status, message, reload, failedFor } = useSaved();

  const industry = items.find((i) => i.kind === "Industry")?.label;
  const problem = items.find((i) => i.kind === "Problem")?.label;
  const hasCompanies = items.some((i) => i.kind === "Company");
  const focus = problem ?? industry;
  const suggested = problem
    ? `Find a software role at a company working on ${problem.toLowerCase()}`
    : hasCompanies && industry
      ? `Find a software role at a ${industry.toLowerCase()} company`
      : industry
        ? `Understand ${industry.toLowerCase()}`
        : "Understand an industry";

  return (
    <div>
      <Trail crumbs={[{ label: "Saved" }]} />
      <PageTitle title="Saved" sub="Everything you kept while exploring, in one place." />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="min-w-0">
          <h2 className="text-sm font-sans-semibold text-ink-muted">
            Saved{industry ? `, ${industry.toLowerCase()}` : ""}
          </h2>
          {status === "loading" ? (
            <Skeleton className="mt-2 h-40 rounded-md" />
          ) : status === "error" ? (
            <div className="mt-2">
              <ErrorBlock what="your saved items" message={message} onRetry={reload} />
            </div>
          ) : items.length ? (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-sm sm:min-w-[28rem]">
                <thead className="text-xs text-ink-muted">
                  <tr className="border-b border-line-strong">
                    <th className="py-2 pr-3 font-sans-medium">Item</th>
                    <th className="py-2 pr-3 font-sans-medium">Kind</th>
                    <th className="hidden py-2 pr-3 font-sans-medium sm:table-cell">Saved</th>
                    <th className="py-2 font-sans-medium">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((i) => (
                    <tr key={i.id}>
                      <td className="break-words py-2.5 pr-3">
                        {i.sourceUrl ? (
                          <TextLink href={i.sourceUrl} external>
                            {i.label}
                          </TextLink>
                        ) : (
                          <Link
                            href={i.href}
                            className="text-ink hover:underline hover:underline-offset-4"
                          >
                            {i.label}
                          </Link>
                        )}
                        {failedFor(i.id, i.kind) ? (
                          <Notice size="xs" className="mt-1">
                            Could not remove {i.label}. Try again.
                          </Notice>
                        ) : null}
                      </td>
                      <td className="py-2.5 pr-3 text-ink-muted">{i.kind}</td>
                      <td className="hidden whitespace-nowrap py-2.5 pr-3 text-ink-muted sm:table-cell">
                        {dateOf(i.savedAt)}
                      </td>
                      <td className="py-2 text-right">
                        <Button
                          variant="ghost"
                          size="xs"
                          aria-label={`Remove ${i.label} from saved`}
                          onClick={() => remove(i.id)}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-2">
              <EmptyBlock
                title="Nothing saved yet"
                action={
                  <Button href="/explore" variant="quiet" size="sm">
                    Explore an industry
                  </Button>
                }
              >
                Press Save on an industry, problem, company or person and it shows here.
              </EmptyBlock>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <GoalMaker
            key={suggested}
            initial={suggested}
            industry={industry}
            intro={
              items.length
                ? `Your saves point to ${focus ? focus.toLowerCase() : "this area"}. IntroLee uses your ${items.length} saved ${items.length === 1 ? "item" : "items"} as a starting point. Edit the goal if you like.`
                : "Save a few things first, or write the goal yourself."
            }
          />
          {items.length ? (
            <p className="rounded-md border border-line bg-surface-raised p-4 text-sm text-ink">
              Other goals that fit these saves: a founder idea
              {focus ? ` around ${focus.toLowerCase()}` : ""}, or following the people here and
              meeting them later.
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export function SavedPage() {
  return (
    <Screen>
      <SavedBody />
    </Screen>
  );
}
