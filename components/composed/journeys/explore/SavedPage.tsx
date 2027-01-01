"use client";

import Link from "next/link";
import { useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { ListTools } from "@/components/ui/ListTools";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { usePagination } from "@/hooks/usePagination";
import { ANY, counted, matches, savedDay, shownFilters, valueFilter } from "@/lib/explore/lists";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { GoalMaker } from "./GoalMaker";
import { useSaved, type SavedKind } from "./hooks";
import { Trail } from "./Trail";

const COLUMNS: DataColumn[] = [
  { key: "item", label: "Item" },
  { key: "kind", label: "Kind" },
  { key: "saved", label: "Saved" },
  { key: "remove", label: "" },
];
const KINDS: { id: SavedKind; label: string }[] = [
  { id: "Company", label: "Companies" },
  { id: "Industry", label: "Industries" },
  { id: "Problem", label: "Problems" },
  { id: "Person", label: "People" },
  { id: "Finding", label: "Findings" },
];

function SavedBody() {
  const { items, remove, status, message, reload, failedFor } = useSaved();
  const [kind, setKind] = useState<string>(ANY);
  const [query, setQuery] = useState("");
  const shown = items.filter(
    (i) => (kind === ANY || i.kind === kind) && matches(query, i.label, i.kind),
  );
  const pages = usePagination(shown, ROWS_PAGE, `${kind}:${query}`);
  const narrowed = kind !== ANY || query.trim() !== "";
  const clear = () => {
    setKind(ANY);
    setQuery("");
  };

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
    <>
      <Trail crumbs={[{ label: "Saved" }]} />
      <ListPage
        title="Saved"
        icon="star"
        info="Everything you kept while exploring, in one place."
        summary={items.length ? counted(items.length, "item", "items") : undefined}
        detail={industry ? industry.toLowerCase() : undefined}
        tools={
          needsTools(items.length) ? (
            <ListTools
              find={{ label: "Search what you saved", value: query, onChange: setQuery }}
              filters={shownFilters([
                valueFilter({
                  id: "kind",
                  label: "Kind",
                  all: "Everything",
                  value: kind,
                  choices: KINDS.map((k) => ({
                    ...k,
                    count: items.filter((i) => i.kind === k.id).length,
                  })),
                  onChange: setKind,
                }),
              ])}
              onClear={narrowed ? clear : undefined}
            />
          ) : null
        }
        pages={pages}
        aside={
          <>
            <GoalMaker
              key={suggested}
              initial={suggested}
              industry={industry}
              intro={
                items.length
                  ? `Your saves point to ${focus ? focus.toLowerCase() : "this area"}. IntroLee uses your ${items.length} saved ${items.length === 1 ? "item" : "items"} as a starting point. Edit the goal if you like.`
                  : status === "ready"
                    ? "Save a few things first, or write the goal yourself."
                    : "Write the goal yourself, or wait for your saved items."
              }
            />
            {items.length ? (
              <p className="rounded-card bg-surface-raised p-4 text-sm text-ink">
                Other goals that fit these saves: a founder idea
                {focus ? ` around ${focus.toLowerCase()}` : ""}, or following the people here and
                meeting them later.
              </p>
            ) : null}
          </>
        }
      >
        {status === "loading" ? (
          <ListSkeleton label="Loading your saved items" />
        ) : status === "error" ? (
          <ErrorBlock what="your saved items" message={message} onRetry={reload} />
        ) : shown.length ? (
          <DataTable
            columns={COLUMNS}
            rows={pages.pageItems.map((i) => ({
              id: i.id,
              cells: {
                item: (
                  <>
                    {i.sourceUrl ? (
                      <TextLink href={i.sourceUrl} external>
                        {i.label}
                      </TextLink>
                    ) : (
                      <Link
                        href={i.href}
                        className="font-sans-semibold text-ink hover:underline hover:underline-offset-4"
                      >
                        {i.label}
                      </Link>
                    )}
                    {failedFor(i.id, i.kind) ? (
                      <Notice size="xs" className="mt-1">
                        Could not remove {i.label}. Try again.
                      </Notice>
                    ) : null}
                  </>
                ),
                kind: <span className="text-ink-muted">{i.kind}</span>,
                saved: (
                  <span className="whitespace-nowrap text-ink-muted">{savedDay(i.savedAt)}</span>
                ),
                remove: (
                  <Button
                    variant="ghost"
                    size="xs"
                    aria-label={`Remove ${i.label} from saved`}
                    onClick={() => remove(i.id)}
                  >
                    Remove
                  </Button>
                ),
              },
            }))}
          />
        ) : items.length ? (
          <NoMatch total={items.length} many="saved items" onClear={clear} />
        ) : (
          <EmptyBlock
            title="Nothing saved yet"
            action={
              <Button href="/explore" size="sm">
                Explore an industry
              </Button>
            }
          >
            Press Save on an industry, problem, company or person and it shows here.
          </EmptyBlock>
        )}
      </ListPage>
    </>
  );
}

export function SavedPage() {
  return (
    <Screen>
      <SavedBody />
    </Screen>
  );
}
