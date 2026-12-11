"use client";

import Link from "next/link";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";

import { GoalMaker } from "./GoalMaker";
import { useSaved } from "./hooks";
import { Trail } from "./Trail";

const dateOf = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function SavedBody() {
  const { items, remove } = useSaved();

  const industry = items.find((i) => i.kind === "Industry")?.label ?? "climate tech";
  const suggested = `Understand ${industry.toLowerCase()}`;

  return (
    <div>
      <Trail crumbs={[{ label: "Saved" }]} />
      <PageTitle title="Saved" sub="Companies, people and industries you kept while exploring." />

      {items.length ? (
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full text-left text-sm">
            <thead className="text-2xs uppercase tracking-wide text-ink-muted">
              <tr>
                <th className="px-4 py-2 font-sans-medium">Item</th>
                <th className="px-4 py-2 font-sans-medium">Kind</th>
                <th className="px-4 py-2 font-sans-medium">Saved</th>
                <th className="px-4 py-2 font-sans-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((i) => (
                <tr key={i.id}>
                  <td className="px-4 py-2">
                    <Link
                      href={i.href}
                      className="font-sans-semibold text-ink underline underline-offset-4"
                    >
                      {i.label}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-ink-muted">{i.kind}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-ink-muted">
                    {dateOf(i.savedAt)}
                  </td>
                  <td className="px-4 py-2 text-right">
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
        <EmptyBlock
          title="Nothing saved yet"
          action={
            <Button href="/explore" variant="quiet" size="sm">
              Explore an industry
            </Button>
          }
        >
          Press Save on a company, person or industry and it shows here.
        </EmptyBlock>
      )}

      <div className="mt-8 max-w-2xl">
        <GoalMaker key={suggested} initial={suggested} />
      </div>
    </div>
  );
}

export function SavedPage() {
  return (
    <Screen what="your saved items">
      <SavedBody />
    </Screen>
  );
}
