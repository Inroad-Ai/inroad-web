import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { LANDING } from "@/lib/landing/landing-copy";

const PROMISES = [
  { icon: "clock", text: "Results start to show right away" },
  { icon: "link", text: "Every fact shows where it came from" },
  { icon: "send", text: "Nothing is sent until you say yes" },
];

/** An invented example of a finished search, always labelled as one. */
export function WhatYouGet() {
  const { example } = LANDING.founder;
  return (
    <aside className="rounded-card border border-line bg-side p-4">
      <h2 className="text-base font-sans-semibold text-ink">What you will get</h2>
      <div className="mt-3 rounded-card border border-line bg-paper p-4 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-sans-semibold text-ink">
          <Badge tone="neutral">Example</Badge>
          Find customers
        </p>
        <ul className="mt-3 divide-y divide-line">
          {example.rows.map((entry) => (
            <li key={entry.name} className="flex items-center gap-3 py-2.5">
              <CompanyLogo logoUrl={null} seed={entry.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-sans-semibold text-ink">{entry.name}</span>
                <span className="block text-xs text-ink-muted">{entry.detail}</span>
              </span>
              <Badge tone="success">{entry.tag}</Badge>
            </li>
          ))}
        </ul>
        <div className="mt-2 rounded-sm bg-surface-raised p-3">
          <p className="text-xs font-sans-semibold text-ink-muted">{example.draftLabel}</p>
          <p className="mt-1 text-sm text-ink">{example.draft}</p>
        </div>
      </div>
      <ul className="mt-4 grid gap-2 text-sm text-ink-muted">
        {PROMISES.map((promise) => (
          <li key={promise.icon} className="flex items-center gap-2">
            <span className="text-accent">
              <Ic n={promise.icon} size="s" />
            </span>
            {promise.text}
          </li>
        ))}
      </ul>
    </aside>
  );
}
