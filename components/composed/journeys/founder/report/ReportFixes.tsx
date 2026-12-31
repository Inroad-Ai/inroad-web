"use client";

import { useState } from "react";

import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Tabs } from "@/components/ui/Tabs";
import {
  AREA,
  fixesText,
  IMPACT_LABEL,
  type Impact,
  type SiteArea,
  type SiteFinding,
} from "@/lib/founder/site-score";

const FIRST = 7;
const TONE: Record<Impact, BadgeTone> = { high: "rose", medium: "amber", low: "neutral" };

function Fix({ fix, open, onOpen }: { fix: SiteFinding; open: boolean; onOpen: () => void }) {
  const more = Boolean(fix.pages?.length || (fix.fix && !fix.passed));
  return (
    <li className={open ? "bg-accent-subtle/40" : ""}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onOpen}
        className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-surface-raised"
      >
        <span className={`shrink-0 ${fix.passed ? "text-success" : "text-accent"}`}>
          <Ic n={fix.passed ? "check" : AREA[fix.area].icon} size="s" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-sans-semibold text-ink">{fix.label}</span>
          <span className={`text-ink-muted ${open ? "break-words" : "line-clamp-1"}`}>
            {fix.seen}
          </span>
        </span>
        {fix.passed ? null : <Badge tone={TONE[fix.impact]}>{IMPACT_LABEL[fix.impact]}</Badge>}
        {more ? (
          <span className={`transition-transform duration-fast ${open ? "rotate-180" : ""}`}>
            <Ic n="chevd" size="s" />
          </span>
        ) : null}
      </button>
      {open && more ? (
        <dl className="grid animate-fade-in gap-3 px-4 pb-4 pl-11 text-sm">
          {fix.fix && !fix.passed ? (
            <div>
              <dt className="text-xs text-ink-muted">What to do</dt>
              <dd className="text-ink">{fix.fix}</dd>
            </div>
          ) : null}
          {fix.pages?.length ? (
            <div>
              <dt className="text-xs text-ink-muted">On these pages</dt>
              <dd>
                <ul className="grid gap-0.5 break-all text-ink">
                  {fix.pages.map((page) => (
                    <li key={page}>{page}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </li>
  );
}

/** What to change on the website, the biggest gain first, and what already works. */
export function ReportFixes({
  address,
  findings,
  area,
  onArea,
}: {
  address: string;
  findings: SiteFinding[];
  /** Only this area; null shows all. */
  area: SiteArea | null;
  onArea: (area: SiteArea | null) => void;
}) {
  const own = findings.filter((finding) => !area || finding.area === area);
  const fixes = own.filter((finding) => !finding.passed);
  const good = own.filter((finding) => finding.passed);
  const [tab, setTab] = useState<"fix" | "good">("fix");
  const [open, setOpen] = useState<string | null>(fixes[0]?.id ?? null);
  const [copied, setCopied] = useState(false);
  const [everything, setEverything] = useState(false);
  const listed = tab === "fix" ? fixes : good;
  const shown = everything ? listed : listed.slice(0, FIRST);

  async function copy() {
    try {
      await navigator.clipboard.writeText(fixesText(address, findings));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-label="What to change"
      className="min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <Tabs
          items={[
            { id: "fix", label: "To fix", count: fixes.length },
            { id: "good", label: "Already good", count: good.length },
          ]}
          activeId={tab}
          onChange={(id) => setTab(id as "fix" | "good")}
        />
        {area ? (
          <Button
            size="xs"
            variant="quiet"
            icon={<Ic n="x" size="xs" />}
            iconPosition="end"
            onClick={() => onArea(null)}
          >
            {AREA[area].label}
          </Button>
        ) : null}
        {fixes.length ? (
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => void copy()}>
            <span aria-live="polite">{copied ? "Copied" : "Copy for my developer"}</span>
          </Button>
        ) : null}
      </div>
      {shown.length ? (
        <ul className="divide-y divide-line">
          {shown.map((finding) => (
            <Fix
              key={finding.id}
              fix={finding}
              open={open === finding.id}
              onOpen={() => setOpen(open === finding.id ? null : finding.id)}
            />
          ))}
          {listed.length > shown.length ? (
            <li className="px-4 py-3 text-center">
              <Button size="sm" variant="ghost" onClick={() => setEverything(true)}>
                {`Show ${listed.length - shown.length} more`}
              </Button>
            </li>
          ) : null}
        </ul>
      ) : (
        <p className="px-4 py-8 text-center text-sm text-ink-muted">
          {tab === "fix" ? "Nothing to fix here." : "Nothing passes here yet."}
        </p>
      )}
    </section>
  );
}
