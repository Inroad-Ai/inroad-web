"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

import { companyDisplayName } from "@/lib/company-brief";
import { formatRelativeDays } from "@/lib/format";
import { USUAL_SCAN_SENTENCE, USUAL_SCAN_TIMING } from "@/lib/match-scan";
import { groupQueries } from "@/lib/discover-queries";
import { useResearchRuns } from "@/lib/research-runs";
import { useDiscoverQueries } from "@/hooks/useDiscoverQueries";
import { useProfile } from "@/hooks/useProfile";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Notice } from "@/components/ui/Notice";

import { MatchScanRow } from "../../research/MatchScanRow";
import { ResearchSteps } from "../../research/ResearchSteps";
import { ScanTimer } from "../../research/ScanTimer";
import { isMatchInFlight, useMatchScans } from "../../research/useMatchScans";
import { useRecentCompanies } from "../../research/useRecentCompanies";
import { Btn, Ic, Section } from "../kit";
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = domain.trim();
    if (next && !active) startResearch(next);
  }

  const { queries, loading: queriesLoading, error: queriesError } = useDiscoverQueries();
  const groups = groupQueries(queries);

  return (
    <div style={{ maxWidth: 1040 }}>
      <h1 className="t">Find companies</h1>
      <div className="sub">
        Paste a company website to get a brief, or let your profile find companies for you.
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

      <DiscoverSuggestions
        profile={profile}
        recent={recent}
        matchBusy={matchBusy}
        onFindMatches={runMatch}
      />

      <Section title="Start from a search idea" style={{ marginTop: 44 }}>
        {queriesLoading ? (
          <p className="sm muted">Loading search ideas...</p>
        ) : queriesError ? (
          <Notice boxed>{queriesError}</Notice>
        ) : groups.length === 0 ? (
          <p className="sm muted">No search ideas yet.</p>
        ) : (
          <div
            className="row split"
            style={{ gap: 40, alignItems: "flex-start", flexWrap: "wrap" }}
          >
            {groups.map((group) => (
              <div key={group.category} style={{ flex: "1 1 280px", minWidth: 0 }}>
                <div className="sm faint" style={{ marginBottom: 8 }}>
                  {group.title}
                </div>
                {group.queries.map((query) => (
                  <Link
                    key={query.slug}
                    href={`/research/results?slug=${encodeURIComponent(query.slug)}`}
                    className="row"
                    style={{ gap: 10, padding: "9px 10px", margin: "0 -10px", borderRadius: 10 }}
                  >
                    <span className="m" style={{ flex: 1, minWidth: 0 }}>
                      {query.label}
                    </span>
                    <span className="faint">
                      <Ic n="chev" size="s" />
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        )}
      </Section>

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
          <span className="st teal sm">
            <i />
            Company match scan
          </span>
        ) : null}
        {!active && !scanning ? <span className="sm faint">Nothing is running.</span> : null}
        <span className="sp" />
        {scanning ? (
          <ScanTimer startedAt={scanning.startedAt} />
        ) : (
          <span className="sm faint">Match scan: {USUAL_SCAN_TIMING}</span>
        )}
      </div>

      {matchRuns.length > 0 ? (
        <Section title="Your scans" style={{ marginTop: 36 }}>
          <ul style={{ listStyle: "none" }} className="divide-y divide-line">
            {matchRuns.map((scan) => (
              <MatchScanRow key={scan.id} run={scan} onRetry={retryMatchPoll} />
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Recently researched" style={{ marginTop: 36 }}>
        {recent === null ? null : recent.length === 0 ? (
          <p className="sm muted">Companies you research show up here.</p>
        ) : (
          <div className="list">
            {recent.map((company) => (
              <Link key={company.id} href={`/companies/${company.id}`}>
                <CompanyLogo logoUrl={company.logo_url} seed={company.domain} size="sm" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="m">{companyDisplayName(company)}</div>
                  <div className="xs faint">
                    {company.domain} · {formatRelativeDays(company.updated_at)}
                  </div>
                </div>
                <span className="faint">
                  <Ic n="chev" size="s" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
