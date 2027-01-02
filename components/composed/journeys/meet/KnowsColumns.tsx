"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { KnownItem, Knows } from "@/lib/api-client/meet-people";
import { editHref, forget, proofLink, saveGuess } from "@/lib/data/meet-knows";
import { seenOn } from "@/lib/data/meet-people-view";

const BUTTON = "border-solid max-sm:h-11";
/** By how many columns are filled. An empty one never takes a share of the row. */
const ROW: Record<number, string> = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3" };
const ITEMS: Record<number, string> = { 1: "sm:columns-2 xl:columns-3", 2: "xl:columns-2" };
const FAILED = "Could not save that. Try again.";

function Item({ item, children }: { item: KnownItem; children: React.ReactNode }) {
  const where = [item.source, seenOn(item.date)].filter(Boolean).join(", ");
  return (
    <li className="mb-3 break-inside-avoid rounded-card border border-line bg-surface p-4">
      <p className="break-words text-sm font-sans-semibold text-ink">{item.text}</p>
      {where ? <p className="mt-0.5 text-xs text-ink-muted">{where}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">{children}</div>
    </li>
  );
}

function Column({
  icon,
  title,
  hint,
  tone,
  empty,
  across,
  children,
}: {
  icon: string;
  title: string;
  hint: string;
  tone: string;
  empty: string;
  /** How many filled columns share the row: the fewer, the more items sit side by side. */
  across: number;
  children: React.ReactNode[];
}) {
  return (
    <section className={`rounded-card p-4 ${tone}`}>
      <header className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-md bg-surface text-ink-muted">
          <Ic n={icon} />
        </span>
        <div>
          <h3 className="text-sm font-sans-semibold text-ink">{title}</h3>
          <p className="text-xs text-ink-muted">{hint}</p>
        </div>
      </header>
      {children.length > 0 ? (
        <ul className={`-mb-3 mt-3 gap-3 ${ITEMS[across] ?? ""}`}>{children}</ul>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">{empty}</p>
      )}
    </section>
  );
}

/** What she told us, what was read, and what is only a guess. */
export function KnowsColumns({ goalId, knows }: { goalId: string; knows: Knows }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);

  async function run(id: string, work: () => Promise<void>) {
    setBusy(id);
    setFailed(null);
    try {
      await work();
      setAsking(null);
    } catch (error) {
      setFailed(error instanceof Error ? error.message : FAILED);
    } finally {
      setBusy(null);
    }
  }

  const change = (item: KnownItem) => (
    <Button
      size="sm"
      variant="ghost"
      className="max-sm:h-11"
      href={editHref(item)}
      icon={<Ic n="pen" />}
    >
      Change
    </Button>
  );

  const across = [knows.told, knows.read, knows.guesses].filter((items) => items.length > 0).length;
  const columns = [
    {
      count: knows.told.length,
      column: (
        <Column
          key="told"
          across={across}
          icon="user"
          title="You told us"
          hint="What you typed or confirmed"
          tone="bg-accent-subtle"
          empty="Nothing yet."
        >
          {knows.told.map((item) => (
            <Item key={item.id} item={item}>
              {asking === item.id ? (
                <>
                  <span className="text-sm text-ink">Remove this from your profile?</span>
                  <Button
                    size="sm"
                    className="max-sm:h-11"
                    loading={busy === item.id}
                    onClick={() => void run(item.id, () => forget(goalId, item.id))}
                  >
                    Yes, forget
                  </Button>
                  <Button
                    size="sm"
                    variant="quiet"
                    className={BUTTON}
                    onClick={() => setAsking(null)}
                  >
                    Keep
                  </Button>
                </>
              ) : (
                <>
                  {change(item)}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="max-sm:h-11"
                    icon={<Ic n="trash" />}
                    onClick={() => setAsking(item.id)}
                  >
                    Forget
                  </Button>
                </>
              )}
            </Item>
          ))}
        </Column>
      ),
    },
    {
      count: knows.read.length,
      column: (
        <Column
          key="read"
          across={across}
          icon="file"
          title="We read it"
          hint="From your pages and documents"
          tone="bg-surface-raised"
          empty="Nothing read from a page or a document yet."
        >
          {knows.read.map((item) => {
            const proof = proofLink(item);
            return (
              <Item key={item.id} item={item}>
                {change(item)}
                {proof ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="max-sm:h-11"
                    href={proof.href}
                    icon={<Ic n="link" />}
                    {...(proof.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {proof.label}
                  </Button>
                ) : null}
              </Item>
            );
          })}
        </Column>
      ),
    },
    {
      count: knows.guesses.length,
      column: (
        <Column
          key="guesses"
          across={across}
          icon="info"
          title="Our guess"
          hint="Tell us if it is true"
          tone="bg-warning-subtle"
          empty="No guesses yet. They are counted from what you do."
        >
          {knows.guesses.map((item) => (
            <Item key={item.id} item={item}>
              {(["true", "wrong"] as const).map((answer) => (
                <Button
                  key={answer}
                  size="sm"
                  variant="quiet"
                  className={BUTTON}
                  disabled={busy === item.id}
                  icon={<Ic n={answer === "true" ? "check" : "x"} />}
                  onClick={() => void run(item.id, () => saveGuess(goalId, item.id, answer))}
                >
                  {answer === "true" ? "True" : "Wrong"}
                </Button>
              ))}
            </Item>
          ))}
        </Column>
      ),
    },
  ];
  const filled = columns.filter(({ count }) => count > 0);
  const empty = columns.filter(({ count }) => count === 0);

  return (
    <div className="grid grid-cols-1 gap-5">
      {failed ? <Notice tone="error">{failed}</Notice> : null}
      {[filled, empty].map((row, index) =>
        row.length > 0 ? (
          <div
            key={index === 0 ? "filled" : "empty"}
            className={`grid grid-cols-1 items-start gap-5 ${ROW[row.length] ?? ""}`}
          >
            {row.map(({ column }) => column)}
          </div>
        ) : null,
      )}
      {knows.questions.length > 0 ? (
        <section className="mt-5 grid gap-3">
          <h3 className="text-base font-sans-semibold text-ink">Answers that would help most</h3>
          <ul className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {knows.questions.map((item) => (
              <li key={item.id} className="rounded-card border border-line bg-surface p-5">
                <p className="text-sm font-sans-semibold text-ink">{item.text}</p>
                {item.source ? <p className="mt-1 text-sm text-ink-muted">{item.source}</p> : null}
                <Button
                  size="sm"
                  variant="quiet"
                  className={`mt-3 ${BUTTON}`}
                  href={editHref(item)}
                >
                  Answer
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
