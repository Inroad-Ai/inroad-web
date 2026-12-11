"use client";

import { useRef, useState, type FormEvent } from "react";

import { USUAL_SCAN_SENTENCE } from "@/lib/match-scan";

import { useResearchRuns } from "@/lib/research-runs";

import { useProfile } from "@/hooks/useProfile";
import { useDiscoverChips, useDiscoverQueries } from "@/hooks/useDiscoverQueries";

import { Notice } from "@/components/ui/Notice";

import { ResearchSteps } from "../research/ResearchSteps";
import { ScanTimer } from "../research/ScanTimer";
import { isMatchInFlight, useMatchScans } from "../research/useMatchScans";
import { useRecentCompanies } from "../research/useRecentCompanies";
import { Btn, Ic } from "@/components/ui/kit";
import { DiscoverChips } from "./DiscoverChips";
import { RecentChips, ScanHistory } from "./DiscoverSections";
import { DiscoverSuggestions } from "./DiscoverSuggestions";

export function DiscoverPage() {
  const [domain, setDomain] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { profile } = useProfile();
  const { runs, startResearch } = useResearchRuns();
  const scans = useMatchScans();
  const { matchBusy, matchRuns, runMatch, retryMatchPoll } = scans;

  const active = runs.find((run) => run.state === "pending");
  const latest = runs[0];
  const finished = runs.filter((run) => run.state === "done").length;
  const recent = useRecentCompanies(finished);
  const scanning = matchRuns.find(isMatchInFlight);
  const ideas = useDiscoverQueries();
  const chips = useDiscoverChips();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = domain.trim();
    if (next && !active) startResearch(next);
  }

  return (
    <div style={{ maxWidth: 1040 }}>
      <h1 className="t">Find companies</h1>
      <div className="sub">
        Paste a company website to get a brief, or let your profile find companies for you.
      </div>
      <div style={{ marginTop: 16 }}>
        <Btn kind="p" icon="arrow" end onClick={runMatch} disabled={matchBusy}>
          {matchBusy ? "Starting..." : "Find companies for me"}
        </Btn>
      </div>

      <form
        onSubmit={submit}
        className="field lg focus"
        style={{ marginTop: 26, color: "rgb(var(--color-ink))" }}
      >
        <Ic n="search" size="l" />
        <label htmlFor="research-domain" className="sr-only">
          Company website
        </label>
        <input
          ref={inputRef}
          id="research-domain"
          name="domain"
          value={domain}
          onChange={(event) => setDomain(event.target.value)}
          placeholder="Paste a company website, e.g. stripe.com"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          disabled={Boolean(active)}
          style={{
            flex: 1,
            minWidth: 0,
            background: "none",
            border: 0,
            outline: 0,
            color: "inherit",
            font: "inherit",
          }}
        />
        <button
          type="submit"
          className="btn p"
          disabled={Boolean(active) || domain.trim().length === 0}
        >
          {active ? "Researching..." : "Research"}
          <Ic n="arrow" size="s" />
        </button>
      </form>

      <div style={{ marginTop: 18 }}>
        {active ? (
          <ResearchSteps run={active} />
        ) : latest?.state === "done" && latest.companyId ? (
          <div className="note teal" style={{ alignItems: "center" }}>
            <Ic n="check" size="s" />
            <span style={{ flex: 1 }}>
              <b>{latest.domain}</b> is ready.
            </span>
            <Btn kind="p sm" href={`/companies/${latest.companyId}`}>
              Open brief
            </Btn>
          </div>
        ) : latest?.state === "failed" ? (
          <Notice boxed>
            {latest.domain}: {latest.error ?? "Research stopped. Try again."}
          </Notice>
        ) : (
          <div className="sm faint">
            {USUAL_SCAN_SENTENCE}. You can leave this page; it keeps going.
          </div>
        )}
      </div>

      <RecentChips recent={recent} />

      <DiscoverSuggestions
        profile={profile}
        recent={recent}
        matchBusy={matchBusy}
        onFindMatches={runMatch}
        queries={ideas.queries}
      />

      <DiscoverChips {...chips} />

      <ScanHistory runs={matchRuns} onRetry={retryMatchPoll} />

      {active || scanning ? (
        <div
          className="row wrap"
          style={{
            gap: 18,
            marginTop: 30,
            paddingTop: 18,
            borderTop: "1px solid rgb(var(--color-line))",
          }}
        >
          <span className="muted sm">Running now</span>
          {active ? (
            <span className="st teal sm">
              <i />
              {active.domain}
            </span>
          ) : null}
          {scanning ? (
            <>
              <span className="st teal sm">
                <i />
                Company match scan
              </span>
              <span className="sp" />
              <ScanTimer startedAt={scanning.startedAt} />
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
