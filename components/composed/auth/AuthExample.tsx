"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Tabs } from "@/components/ui/Tabs";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import { LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";

const TABS = JOURNEY_ORDER.map((id) => ({ id, label: JOURNEYS[id].name }));

/** An invented example of what a pipeline gives back, beside the sign-in forms. */
export function AuthExample({ initial = "founder" }: { initial?: LandingPipeline }) {
  const [pipeline, setPipeline] = useState<LandingPipeline>(initial);
  const { example } = LANDING[pipeline];

  return (
    <div>
      <Tabs
        items={TABS}
        activeId={pipeline}
        onChange={(id) => setPipeline(id as LandingPipeline)}
      />
      <div className="mt-4 rounded-card border border-line bg-paper p-5 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-sans-semibold text-ink">
          <Badge tone="neutral">Example</Badge>
          {JOURNEYS[pipeline].name}
        </p>
        <p className="mt-3 text-sm text-ink-muted">&quot;{example.request}&quot;</p>
        <ul className="mt-4 grid gap-3">
          {example.rows.map((entry) => (
            <li key={entry.name} className="flex items-center gap-3">
              <CompanyLogo logoUrl={null} seed={entry.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-sans-semibold text-ink">{entry.name}</span>
                <span className="block text-xs text-ink-muted">{entry.detail}</span>
              </span>
              <Badge tone="success">{entry.tag}</Badge>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-sm bg-surface-raised p-3">
          <p className="text-xs font-sans-semibold text-ink-muted">{example.draftLabel}</p>
          <p className="mt-1 text-sm text-ink">{example.draft}</p>
        </div>
      </div>
    </div>
  );
}
