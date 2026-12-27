"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { isMissing, type KnownItem, type Knows } from "@/lib/api-client/meet-knows-pending";
import { editHref, forget, fromOf, proofLink, saveGuess } from "@/lib/data/meet-knows";
import { seenOn } from "@/lib/data/meet-people-view";

const BUTTON = "border-solid max-sm:h-11";
const FAILED = "Could not save that. Try again.";

function Item({ item, children }: { item: KnownItem; children: React.ReactNode }) {
  const where = [fromOf(item), seenOn(item.date)].filter(Boolean).join(", ");
  return (
    <li className="rounded-card border border-line bg-surface p-4">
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
  children,
}: {
  icon: string;
  title: string;
  hint: string;
  tone: string;
  empty: string;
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
        <ul className="mt-3 grid gap-3">{children}</ul>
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
  const [cannotForget, setCannotForget] = useState(false);

  async function run(id: string, work: () => Promise<void>, onMissing?: () => void) {
    setBusy(id);
    setFailed(null);
    try {
      await work();
      setAsking(null);
    } catch (error) {
      if (onMissing && isMissing(error)) onMissing();
      else setFailed(error instanceof Error ? error.message : FAILED);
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

  return (
    <div className="grid gap-3">
      {failed ? <Notice tone="error">{failed}</Notice> : null}
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <Column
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
                    onClick={() =>
                      void run(
                        item.id,
                        () => forget(goalId, item.id),
                        () => setCannotForget(true),
                      )
                    }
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
                  {cannotForget ? null : (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="max-sm:h-11"
                      icon={<Ic n="trash" />}
                      onClick={() => setAsking(item.id)}
                    >
                      Forget
                    </Button>
                  )}
                </>
              )}
            </Item>
          ))}
        </Column>
        <Column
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
        <Column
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
      </div>
      {knows.questions.length > 0 ? (
        <section className="mt-5 grid gap-3">
          <h3 className="text-base font-sans-semibold text-ink">Answers that would help most</h3>
          <ul className="grid gap-5 lg:grid-cols-3">
            {knows.questions.map((item) => (
              <li key={item.id} className="rounded-card border border-line bg-surface p-5">
                <p className="text-sm font-sans-semibold text-ink">{item.text}</p>
                {fromOf(item) ? (
                  <p className="mt-1 text-sm text-ink-muted">{fromOf(item)}</p>
                ) : null}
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
