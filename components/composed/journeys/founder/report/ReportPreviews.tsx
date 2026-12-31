"use client";

import { useState } from "react";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { SiteLookup } from "@/lib/founder/reports-api";
import type { SiteAnswer } from "@/lib/founder/site-report";
import { safeHref } from "@/lib/safe-href";

const QUESTION: Record<SiteAnswer["id"], string> = {
  what: "What do they do?",
  who: "Is it for me?",
  price: "Can I afford it?",
  customer: "Who else uses it?",
};

/** How the site looks in a search result, from its own title and description. */
export function SearchPreview({ address, lookup }: { address: string; lookup: SiteLookup }) {
  return (
    <Panel title="How Google shows you">
      <div className="text-sm">
        <p className="flex items-center gap-2">
          <CompanyLogo logoUrl={lookup.facts?.logo_url ?? null} seed={address} size="xs" />
          <span className="truncate text-ink-muted">{address}</span>
        </p>
        <p className="mt-2 line-clamp-1 break-words text-lg text-accent">
          {lookup.title ?? "No page title"}
        </p>
        <p className="mt-0.5 line-clamp-2 break-words text-ink-muted">
          {lookup.description ?? "No description, so Google picks its own words from the page."}
        </p>
      </div>
    </Panel>
  );
}

/** The card people see when somebody shares the link. */
export function SharePreview({ address, lookup }: { address: string; lookup: SiteLookup }) {
  const [failed, setFailed] = useState(false);
  const image = failed ? null : lookup.share_image;
  return (
    <Panel title="When somebody shares your link">
      <div className="overflow-hidden rounded-md border border-line">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- any website's own picture
          <img
            src={image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="aspect-video w-full object-cover"
          />
        ) : (
          <div className="grid aspect-video place-content-center justify-items-center gap-2 bg-surface-raised text-sm text-ink-muted">
            <Ic n="globe" />
            {lookup.share_image ? "The picture did not open" : "No picture set"}
          </div>
        )}
        <div className="border-t border-line p-3 text-sm">
          <p className="truncate text-xs text-ink-muted">{address}</p>
          <p className="line-clamp-1 font-sans-semibold text-ink">{lookup.title ?? address}</p>
        </div>
      </div>
    </Panel>
  );
}

/** The four questions a buyer asks, each with the site's own answer. */
export function BuyerQuestions({ answers }: { answers: SiteAnswer[] }) {
  return (
    <Panel title="What a buyer can tell">
      <dl className="grid gap-4 text-sm">
        {answers.map((answer) => {
          const href = safeHref(answer.url);
          return (
            <div key={answer.id} className="flex gap-3">
              <span
                className={`mt-0.5 h-fit ${answer.value ? "text-success" : "text-ink-faint"}`}
                role="img"
                aria-label={answer.value ? "Answered" : "Not answered"}
              >
                <Ic n={answer.value ? "check" : "info"} size="s" />
              </span>
              <div className="min-w-0">
                <dt className="font-sans-semibold text-ink">{QUESTION[answer.id]}</dt>
                <dd className="line-clamp-3 break-words text-ink-muted">
                  {answer.value ?? "Your site does not say."}
                </dd>
                {href ? (
                  <dd className="text-xs">
                    <TextLink href={href} external>
                      See the page
                    </TextLink>
                  </dd>
                ) : null}
              </div>
            </div>
          );
        })}
      </dl>
    </Panel>
  );
}
