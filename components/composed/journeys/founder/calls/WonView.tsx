"use client";

import { useState, type ReactNode } from "react";

import { CallCard } from "@/components/composed/call/CallCard";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { undoResult } from "@/lib/data/founder-calls";
import { askSentenceText, cameOfIt, contactName, thankYouText } from "@/lib/founder/calls";
import type { FounderCall } from "@/lib/founder/calls-api";

import { SoonTag } from "../SoonTag";
import { MessageDialog } from "./MessageDialog";
import { WonBand } from "./WonBand";

function Todo({
  icon,
  title,
  detail,
  action,
}: {
  icon: "mail" | "globe" | "search";
  title: string;
  detail: string;
  action: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3 text-sm">
      <span
        aria-hidden
        className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-surface-raised text-ink-muted"
      >
        <Ic n={icon} />
      </span>
      <span className="min-w-0 flex-1 basis-40">
        <span className="block break-words font-sans-semibold text-ink">{title}</span>
        <span className="block text-ink-muted">{detail}</span>
      </span>
      {action}
    </li>
  );
}

/** The page once the customer said yes. */
export function WonView({ goalId, call }: { goalId: string; call: FounderCall }) {
  const [dialog, setDialog] = useState<"thanks" | "ask" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const first = contactName(call);
  const facts = cameOfIt(call);
  const quote = call.meeting?.quote;

  async function undo() {
    setBusy(true);
    setError(null);
    try {
      await undoResult(goalId, call.person_id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <WonBand call={call} />
      <div className="grid items-start gap-4 lg:grid-cols-call">
        <div className="grid min-w-0 gap-4">
          {facts.length ? (
            <CallCard title="What came of it">
              <dl className="grid gap-3 sm:grid-cols-3">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex min-w-0 flex-col rounded-md bg-mist p-3">
                    <dt className="order-2 text-xs text-ink-muted">{fact.label}</dt>
                    <dd className="break-words text-xl font-sans-semibold text-ink">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CallCard>
          ) : null}
          <CallCard title="What to do now">
            <ul className="divide-y divide-line">
              <Todo
                icon="mail"
                title={`Thank ${first}`}
                detail="Two lines, ready for you to change"
                action={
                  <Button
                    type="button"
                    size="sm"
                    className="max-sm:h-11"
                    onClick={() => setDialog("thanks")}
                  >
                    Read the thank you
                  </Button>
                }
              />
              <Todo
                icon="globe"
                title={`Ask ${first} for one sentence for your website`}
                detail="Words from a customer help the next one"
                action={
                  <Button
                    type="button"
                    size="sm"
                    variant="quiet"
                    className="border-solid max-sm:h-11"
                    onClick={() => setDialog("ask")}
                  >
                    Read the question
                  </Button>
                }
              />
              <Todo
                icon="search"
                title={`Find more like ${call.company}`}
                detail={
                  call.similar_count
                    ? `${call.similar_count} of the same kind are waiting for your first email`
                    : "Look for more companies of the same kind"
                }
                action={
                  <Button
                    href="/companies"
                    size="sm"
                    variant="quiet"
                    className="border-solid max-sm:h-11"
                  >
                    {call.similar_count ? "Show me the companies" : "Look for companies"}
                  </Button>
                }
              />
            </ul>
          </CallCard>
          <div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="max-sm:h-11"
              loading={busy}
              onClick={() => void undo()}
            >
              They did not say yes after all
            </Button>
            {error ? <Notice>{error}</Notice> : null}
          </div>
        </div>
        <aside className="grid min-w-0 gap-4">
          {quote ? (
            <CallCard title="In their words">
              <blockquote className="break-words text-lg text-ink">“{quote}”</blockquote>
              <p className="mt-2 text-xs text-ink-muted">{first}, in the call</p>
            </CallCard>
          ) : null}
          <CallCard title="What we learnt" action={<SoonTag />}>
            <p className="text-sm text-ink-muted">
              Which kinds of company answer and say yes most often.
            </p>
          </CallCard>
        </aside>
      </div>
      {dialog ? (
        <MessageDialog
          title={dialog === "thanks" ? "Your thank you" : "Your question"}
          text={dialog === "thanks" ? thankYouText(call) : askSentenceText(call)}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
}
