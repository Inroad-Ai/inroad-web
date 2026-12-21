"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  useDiscoverChips,
  useDiscoverQueries,
  useDiscoverQueryResults,
} from "@/hooks/useDiscoverQueries";
import { filterText } from "@/lib/discover-queries";
import { useResearchRuns, type ResearchRun } from "@/lib/research-runs";
import { Notice } from "@/components/ui/Notice";

import { useCompanyIdsByDomain } from "../research/useCompanyIdsByDomain";
import { Bar, Btn, Ic, Lm } from "@/components/ui/kit";

const SIGNAL_LABELS: Record<string, string> = {
  hiring: "Hiring",
  hiring_announcement: "Hiring",
  funding: "Funding",
  launch: "Launch",
};

const PHASE_LABELS: Record<string, string> = {
  verified: "Verifying...",
  gathering: "Gathering...",
  creating_brief: "Writing brief...",
  saving: "Saving...",
};

// The link already goes to the URL, so drop a trailing one from the title.
function cleanTitle(title: string): string {
  return title.replace(/\s*\|?\s*https?:\/\/\S+\s*$/i, "").trim() || title;
}

const CELL_CLIP = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

function signalLabel(type: string): string {
  return SIGNAL_LABELS[type] ?? type.replace(/_/g, " ");
}

function BackLink() {
  return (
    <Link href="/research" className="sm muted row" style={{ gap: 6, marginBottom: 14 }}>
      <Ic n="chev" size="xs" />
      Back to search ideas
    </Link>
  );
}

function RowAction({
  domain,
  companyId,
  run,
  onResearch,
}: {
  domain: string;
  companyId: string | undefined;
  run: ResearchRun | undefined;
  onResearch: (domain: string) => void;
}) {
  const id = run?.state === "done" ? (run.companyId ?? companyId) : companyId;
  if (run?.state === "pending") {
    return (
      <span className="sm muted row" style={{ gap: 6 }} role="status">
        <span
          className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
        {(run.phase && PHASE_LABELS[run.phase]) || "Starting..."}
      </span>
    );
  }
  if (id) {
    return (
      <Btn kind="sm" href={`/companies/${id}`}>
        Open brief
      </Btn>
    );
  }
  return (
    <Btn kind="p sm" onClick={() => onResearch(domain)}>
      {run?.state === "failed" ? "Retry" : "Research"}
    </Btn>
  );
}

export function DiscoverResultsPage() {
  const slug = useSearchParams().get("slug");
  const { chips } = useDiscoverChips();
  const { queries } = useDiscoverQueries();
  const { results, loading, error } = useDiscoverQueryResults(slug);
  const { runs, startResearch } = useResearchRuns();
  const finished = runs.filter((run) => run.state === "done").length;
  const companyIds = useCompanyIdsByDomain(finished);
  const card =
    chips.find((chip) => chip.slug === slug) ?? queries.find((query) => query.slug === slug);

  if (!slug) {
    return (
      <div>
        <BackLink />
        <h1 className="t">Pick a search idea</h1>
        <div className="sub">Choose one of the cards on the Find companies page.</div>
      </div>
    );
  }

  return (
    <div>
      <BackLink />
      <div className="row head">
        <div>
          <h1 className="t">{card?.label ?? "Search results"}</h1>
          <div className="sub">
            {results
              ? `${results.matched} matching ${results.matched === 1 ? "company" : "companies"}. ${
                  results.personalized
                    ? "Ranked for your profile."
                    : "Add a profile to rank these for you."
                }`
              : "Ranked for your profile."}
          </div>
        </div>
      </div>

      {loading ? (
        <p className="sm muted" style={{ padding: "24px 0" }}>
          Running this search...
        </p>
      ) : error ? (
        <div style={{ margin: "20px 0" }}>
          <Notice boxed>{error}</Notice>
        </div>
      ) : results ? (
        <>
          {results.ignored_filters.length > 0 ? (
            <div className="sm faint" style={{ margin: "14px 0" }}>
              Not applied yet: {results.ignored_filters.join(", ")}.
            </div>
          ) : null}
          {!results.personalized ? (
            <Notice boxed>
              <Link href="/profile">Create a profile</Link> for personalized rankings.
            </Notice>
          ) : null}
          {results.truncated ? (
            <div className="sm faint" style={{ margin: "14px 0" }}>
              Showing top {results.items.length} of {results.matched} results.
            </div>
          ) : null}

          {results.items.length === 0 ? (
            <p className="sm muted" style={{ padding: "24px 0" }}>
              No matches yet. Try a broader search or widen your regions
              {Object.keys(results.applied_filters).length > 0
                ? ` (${Object.entries(results.applied_filters)
                    .map(([key, value]) => `${key}: ${filterText(value)}`)
                    .join(", ")})`
                : ""}
              . Try another idea.
            </p>
          ) : (
            <div className="tablewrap">
              <table className="t" style={{ tableLayout: "fixed", width: "100%" }}>
                <thead>
                  <tr>
                    <th style={{ width: 180 }}>Company</th>
                    <th style={{ width: 130 }}>Signal</th>
                    <th>Title</th>
                    <th style={{ width: 100 }}>Fit</th>
                    <th style={{ width: 180 }}>Why it showed up</th>
                    <th style={{ width: 120 }} aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {results.items.map((item, index) => {
                    const fit = Math.round(item.score * 100);
                    return (
                      <tr key={item.signal_id}>
                        <td>
                          <div className="row">
                            <Lm i={item.domain[0]?.toUpperCase()} c={(index % 6) + 1} size="xs" />
                            <span className="m">{item.domain}</span>
                          </div>
                        </td>
                        <td>
                          {signalLabel(item.signal_type)}
                          {item.signal_count > 1 ? (
                            <span className="faint xs" style={{ display: "block" }}>
                              {item.signal_count} signals
                            </span>
                          ) : null}
                        </td>
                        <td style={CELL_CLIP}>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={item.title}
                          >
                            {cleanTitle(item.title)}
                          </a>
                        </td>
                        <td className="num">
                          <div className="row" style={{ gap: 10 }}>
                            <span style={{ width: 28 }}>{fit}</span>
                            <div style={{ width: 60 }}>
                              <Bar v={fit} tone={fit > 85 ? "green" : ""} />
                            </div>
                          </div>
                        </td>
                        <td className="sm muted" style={CELL_CLIP} title={item.reasons.join(". ")}>
                          {item.reasons.join(". ")}
                        </td>
                        <td>
                          <RowAction
                            domain={item.domain}
                            companyId={companyIds.get(item.domain.toLowerCase())}
                            run={runs.find((run) => run.domain === item.domain)}
                            onResearch={startResearch}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
