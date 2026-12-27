import type { ReactNode } from "react";

import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import { thingsTitle } from "@/lib/data/calls";
import { firstName } from "@/lib/data/conversations";
import { hostOf } from "@/lib/data/meet-people-view";
import { safeHref } from "@/lib/safe-href";

import { CallCard } from "./CallCard";

function Source({ source }: { source: string }) {
  const href = safeHref(source);
  if (!href) return <>{source}</>;
  return (
    <TextLink href={href} external>
      {hostOf(source)}
    </TextLink>
  );
}

export type CallPrepLines = {
  say?: { text: string; source?: string | null }[];
  they_may_ask?: { question: string; answer?: string | null; source?: string | null }[];
};

/** What to say, numbered, then what they may ask. */
export function CallLines({
  name,
  prep,
  action,
}: {
  name: string;
  prep: CallPrepLines;
  action?: ReactNode;
}) {
  const say = prep.say ?? [];
  const asks = prep.they_may_ask ?? [];
  return (
    <>
      <CallCard title={say.length ? thingsTitle(say.length) : "Things to say"} action={action}>
        {say.length ? (
          <ol className="divide-y divide-line">
            {say.map((line, i) => (
              <li key={line.text} className="flex gap-3 py-3">
                <span
                  aria-hidden
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-subtle text-sm font-sans-semibold text-accent-hover"
                >
                  {i + 1}
                </span>
                <div className="min-w-0 break-words text-sm">
                  <p className="font-sans-semibold text-ink">{line.text}</p>
                  {line.source ? (
                    <p className="text-ink-muted">
                      <Source source={line.source} />
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-ink-muted">We know too little to suggest anything.</p>
        )}
      </CallCard>
      {asks.length ? (
        <CallCard title={`${firstName(name)} may ask`}>
          <dl className="grid gap-3 sm:grid-cols-2">
            {asks.map((item) => (
              <div key={item.question} className="min-w-0 rounded-md bg-mist px-4 py-3 text-sm">
                <dt className="font-sans-semibold text-accent-hover">{item.question}</dt>
                <dd className="mt-1.5 break-words text-ink">{item.answer ?? "No answer saved."}</dd>
                {item.source ? (
                  <dd className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
                    <Ic n="link" size="xs" />
                    <span className="min-w-0 break-words">
                      <Source source={item.source} />
                    </span>
                  </dd>
                ) : null}
              </div>
            ))}
          </dl>
        </CallCard>
      ) : null}
    </>
  );
}
