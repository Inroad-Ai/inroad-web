"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  useDiscoverChips,
  useDiscoverQueries,
  useDiscoverQueryResults,
} from "@/hooks/useDiscoverQueries";
import { useChipLiveSearch } from "@/hooks/useChipLiveSearch";
import {
  saveDiscoverResults,
  type DiscoverResultItem,
  type SaveDiscoverItem,
} from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { filterText } from "@/lib/discover-queries";
import {
  NO_FILTERS,
  agoText,
  applyFilters,
  dropSuggestions,
  fitOf,
  hasFilters,
  mergeLive,
  writeChipCount,
  type ResultFilters,
} from "@/lib/discover-results";
import { useResearchRuns, type ResearchRun } from "@/lib/research-runs";
import { Notice } from "@/components/ui/Notice";

import { useCompanyIdsByDomain } from "../../research/useCompanyIdsByDomain";
import { Bar, Btn, Ic, Lm } from "../kit";

const PHASE_LABELS: Record<string, string> = {
  verified: "Verifying...",
  gathering: "Gathering...",
  creating_brief: "Writing brief...",
  saving: "Saving...",
};

const LINE = "1px solid rgb(var(--color-line))";
const SAVE_CHUNK = 50;
const HIGHLIGHT_MS = 4000;

// The link already goes to the URL, so drop a trailing one from the title.
function cleanTitle(title: string): string {
  return title.replace(/\s*\|?\s*https?:\/\/\S+\s*$/i, "").trim() || title;
}

const CELL_CLIP = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

const SELECT_STYLE = {
  border: LINE,
  borderRadius: 8,
  padding: "5px 8px",
  background: "transparent",
  color: "inherit",
  font: "inherit",
} as const;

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
  saved,
  onResearch,
}: {
  domain: string;
  companyId: string | undefined;
  run: ResearchRun | undefined;
  saved: boolean;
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
  if (saved) return <span className="sm muted">Saved</span>;
  return (
    <Btn kind="p sm" onClick={() => onResearch(domain)}>
      {run?.state === "failed" ? "Retry" : "Research"}
    </Btn>
  );
}

function ScoreCell({ item }: { item: DiscoverResultItem }) {
  const [open, setOpen] = useState(false);
  const fit = fitOf(item);
  const parts = item.score_breakdown;
  return (
    <div
      style={{ position: "relative" }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="row"
        style={{ gap: 10, background: "none", border: 0, padding: 0, color: "inherit" }}
        aria-expanded={parts ? open : undefined}
        aria-label={`Fit ${fit}${parts ? ". Show how it was scored" : ""}`}
        onClick={() => setOpen((on) => !on)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        <span style={{ width: 28, textAlign: "left" }}>{fit}</span>
        <span style={{ width: 60 }}>
          <Bar v={fit} tone={fit > 85 ? "green" : ""} />
        </span>
      </button>
      {parts && open ? (
        <div
          role="tooltip"
          className="sm"
          style={{
            position: "absolute",
            zIndex: 10,
            top: "100%",
            left: 0,
            marginTop: 6,
            width: 260,
            padding: "10px 12px",
            border: LINE,
            borderRadius: 10,
            background: "rgb(var(--color-surface, 255 255 255))",
            boxShadow: "0 6px 20px rgb(0 0 0 / 0.12)",
          }}
        >
          <div>
            <b>Role {parts.role_score}</b>
            <span className="muted" style={{ display: "block" }}>
              {parts.role_detail}
            </span>
          </div>
          <div style={{ marginTop: 6 }}>
            <b>Skills {parts.skill_score}</b>
            <span className="muted" style={{ display: "block" }}>
              {parts.skills_detail}
            </span>
          </div>
          <div style={{ marginTop: 6 }}>
            <b>Freshness {parts.freshness_score}</b>
            <span className="muted" style={{ display: "block" }}>
              {parts.freshness_detail}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function unionSorted(...lists: (string[] | undefined)[]): string[] {
  return [...new Set(lists.flatMap((list) => list ?? []).filter(Boolean))].sort();
}

function toSaveItem(item: DiscoverResultItem): SaveDiscoverItem {
  return {
    domain: item.domain,
    title: item.title.slice(0, 200),
    url: /^https?:\/\//i.test(item.url) && item.url.length <= 2000 ? item.url : null,
    fit_score: Math.min(100, Math.max(0, fitOf(item))),
    fit_reasons: item.reasons.slice(0, 6),
  };
}

function FilterBar({
  filters,
  onChange,
  modes,
  locations,
  skills,
  levels,
  shown,
  total,
}: {
  filters: ResultFilters;
  onChange: (next: ResultFilters) => void;
  modes: string[];
  locations: string[];
  skills: string[];
  levels: string[];
  shown: number;
  total: number;
}) {
  const set = (patch: Partial<ResultFilters>) => onChange({ ...filters, ...patch });
  return (
    <div style={{ margin: "14px 0" }}>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        {modes.map((mode) => (
          <button
            key={mode}
            type="button"
            className={`pill ${filters.mode === mode ? "on" : ""}`}
            aria-pressed={filters.mode === mode}
            onClick={() => set({ mode: filters.mode === mode ? null : mode })}
          >
            {mode}
          </button>
        ))}
        {locations.length > 0 ? (
          <select
            aria-label="Location"
            style={SELECT_STYLE}
            value={filters.location ?? ""}
            onChange={(e) => set({ location: e.target.value || null })}
          >
            <option value="">Any location</option>
            {locations.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </select>
        ) : null}
        {levels.length > 0 ? (
          <select
            aria-label="Level"
            style={SELECT_STYLE}
            value={filters.seniority ?? ""}
            onChange={(e) => set({ seniority: e.target.value || null })}
          >
            <option value="">Any level</option>
            {levels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        ) : null}
        <select
          aria-label="Posted"
          style={SELECT_STYLE}
          value={filters.withinDays ?? ""}
          onChange={(e) => set({ withinDays: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Any date</option>
          <option value="1">Last day</option>
          <option value="3">Last 3 days</option>
          <option value="7">Last 7 days</option>
        </select>
        <select
          aria-label="Sort"
          style={SELECT_STYLE}
          value={filters.sort}
          onChange={(e) => set({ sort: e.target.value as ResultFilters["sort"] })}
        >
          <option value="list">Original order</option>
          <option value="fit">Best fit</option>
          <option value="newest">Newest</option>
        </select>
      </div>
      {skills.length > 0 ? (
        <div className="row" style={{ gap: 6, flexWrap: "wrap", marginTop: 8 }}>
          {skills.map((skill) => {
            const on = filters.skills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                className={`pill ${on ? "on" : ""}`}
                aria-pressed={on}
                onClick={() =>
                  set({
                    skills: on
                      ? filters.skills.filter((s) => s !== skill)
                      : [...filters.skills, skill],
                  })
                }
              >
                {skill}
              </button>
            );
          })}
        </div>
      ) : null}
      <div className="sm faint row" style={{ gap: 12, marginTop: 8 }}>
        <span>
          Showing {shown} of {total} {total === 1 ? "company" : "companies"}
        </span>
        {hasFilters(filters) ? (
          <button
            type="button"
            className="sm"
            style={{ background: "none", border: 0, padding: 0, textDecoration: "underline" }}
            onClick={() => onChange({ ...NO_FILTERS, sort: filters.sort })}
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Results({
  slug,
  refreshKey,
  onRefresh,
}: {
  slug: string;
  refreshKey: number;
  onRefresh: () => void;
}) {
  const { chips } = useDiscoverChips();
  const { queries } = useDiscoverQueries();
  const { results, loading, error } = useDiscoverQueryResults(slug, refreshKey);
  const live = useChipLiveSearch(slug, refreshKey);
  const { runs, startResearch } = useResearchRuns();
  const finished = runs.filter((run) => run.state === "done").length;
  const companyIds = useCompanyIdsByDomain(finished);
  const card =
    chips.find((chip) => chip.slug === slug) ?? queries.find((query) => query.slug === slug);

  const [filters, setFilters] = useState<ResultFilters>(NO_FILTERS);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const announced = useRef(false);

  const merged = useMemo(
    () => mergeLive(results?.items ?? [], live.items).items,
    [results, live.items],
  );
  const visible = useMemo(() => applyFilters(merged, filters), [merged, filters]);

  useEffect(() => {
    if (results) writeChipCount(slug, merged.length);
  }, [slug, results, merged.length]);

  useEffect(() => {
    if (live.status !== "done" || !results || announced.current) return;
    announced.current = true;
    const { added } = mergeLive(results.items, live.items);
    if (added.length === 0) return;
    setNote(`Found ${added.length} more ${added.length === 1 ? "company" : "companies"}.`);
    setFresh(new Set(added.map((item) => item.domain)));
    const timer = setTimeout(() => setFresh(new Set()), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [live.status, live.items, results]);

  const available = results?.available_filters;
  const modes = unionSorted(
    available?.work_modes,
    live.items.map((i) => i.workplace_type ?? ""),
  );
  const locations = unionSorted(
    available?.locations,
    live.items.map((i) => i.posting_city ?? ""),
  );
  const levels = unionSorted(
    available?.seniority_levels,
    live.items.map((i) => i.seniority ?? ""),
  );
  const skills = unionSorted(
    available?.skills_found,
    live.items.flatMap((i) => i.matched_skills ?? []),
  );

  const allSelected = visible.length > 0 && visible.every((item) => selected.has(item.domain));

  function toggle(domain: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(domain)) next.delete(domain);
      else next.add(domain);
      return next;
    });
  }

  async function save(items: DiscoverResultItem[], research: boolean) {
    if (items.length === 0 || busy) return;
    setBusy(true);
    setNote(null);
    try {
      let added = 0;
      let researching = false;
      for (let at = 0; at < items.length; at += SAVE_CHUNK) {
        const chunk = items.slice(at, at + SAVE_CHUNK);
        const token = await ensureValidAccessToken();
        if (!token) throw new Error("Your session expired. Sign in again.");
        const out = await saveDiscoverResults(chunk.map(toSaveItem), research, token);
        added += out.saved;
        researching = researching || out.researching;
      }
      setSaved((current) => new Set([...current, ...items.map((item) => item.domain)]));
      setSelected(new Set());
      const what = `${added} ${added === 1 ? "company" : "companies"} saved`;
      setNote(
        research
          ? researching
            ? `${what}. Research started.`
            : `${what}. Research could not start, try again from the company.`
          : `${what}.`,
      );
    } catch (caught) {
      setNote(caught instanceof Error ? caught.message : "Could not save these companies.");
    } finally {
      setBusy(false);
    }
  }

  const chosen = merged.filter((item) => selected.has(item.domain));
  const searching = live.status === "searching";

  return (
    <div>
      <BackLink />
      <div className="row head">
        <div>
          <h1 className="t">{card?.label ?? "Search results"}</h1>
          <div className="sub">
            {results
              ? `${merged.length} matching ${merged.length === 1 ? "company" : "companies"}. ${
                  results.personalized
                    ? "Ranked for your profile."
                    : "Add a profile to rank these for you."
                }`
              : "Ranked for your profile."}
          </div>
        </div>
        {results ? (
          <div className="row" style={{ gap: 10 }}>
            {results.cached && results.cached_at ? (
              <span className="xs faint">Saved answer from {agoText(results.cached_at)}</span>
            ) : null}
            <Btn kind="sm" icon="refresh" onClick={onRefresh}>
              Refresh
            </Btn>
          </div>
        ) : null}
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
          {searching ? (
            <div className="sm muted row" style={{ gap: 8, margin: "14px 0" }} role="status">
              <span
                className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
                aria-hidden="true"
              />
              Finding more companies for you...
            </div>
          ) : null}
          {live.status === "failed" ? (
            <div className="sm faint" style={{ margin: "14px 0" }}>
              The wider search did not finish. These are the companies we already know.
            </div>
          ) : null}
          {note ? (
            <div className="sm" role="status" style={{ margin: "14px 0" }}>
              {note}
            </div>
          ) : null}

          {merged.length > 0 ? (
            <>
              <FilterBar
                filters={filters}
                onChange={setFilters}
                modes={modes}
                locations={locations}
                skills={skills}
                levels={levels}
                shown={visible.length}
                total={merged.length}
              />
              <div className="row" style={{ gap: 10, flexWrap: "wrap", margin: "0 0 10px" }}>
                <label className="sm row" style={{ gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() =>
                      setSelected(allSelected ? new Set() : new Set(visible.map((i) => i.domain)))
                    }
                  />
                  Select all
                </label>
                <Btn
                  kind="p sm"
                  disabled={chosen.length === 0 || busy}
                  onClick={() => save(chosen, true)}
                >
                  Research selected{chosen.length > 0 ? ` (${chosen.length})` : ""}
                </Btn>
                <Btn
                  kind="sm"
                  disabled={visible.length === 0 || busy}
                  onClick={() => save(visible, true)}
                >
                  Research all
                </Btn>
                <Btn
                  kind="sm"
                  disabled={visible.length === 0 || busy}
                  onClick={() => save(visible, false)}
                >
                  Save all
                </Btn>
              </div>
            </>
          ) : null}

          {visible.length === 0 ? (
            searching && merged.length === 0 ? (
              <p className="sm muted" style={{ padding: "24px 0" }}>
                Finding companies for you...
              </p>
            ) : merged.length > 0 ? (
              <div className="sm muted" style={{ padding: "24px 0" }}>
                No companies match these filters.
                {dropSuggestions(filters).map((hint) => (
                  <button
                    key={hint.label}
                    type="button"
                    style={{
                      marginLeft: 8,
                      background: "none",
                      border: 0,
                      textDecoration: "underline",
                    }}
                    onClick={() => setFilters(hint.next)}
                  >
                    Try {hint.label}
                  </button>
                ))}
              </div>
            ) : (
              <p className="sm muted" style={{ padding: "24px 0" }}>
                No matches yet
                {Object.keys(results.applied_filters).length > 0
                  ? ` for ${Object.entries(results.applied_filters)
                      .map(([key, value]) => `${key}: ${filterText(value)}`)
                      .join(", ")}`
                  : ""}
                . Try another idea.
              </p>
            )
          ) : (
            <div className="tablewrap">
              <table className="t" style={{ tableLayout: "fixed", width: "100%" }}>
                <thead>
                  <tr>
                    <th style={{ width: 36 }} aria-label="Select" />
                    <th style={{ width: 180 }}>Company</th>
                    <th>Role</th>
                    <th style={{ width: 110 }}>Fit</th>
                    <th style={{ width: 200 }}>Why it showed up</th>
                    <th style={{ width: 120 }} aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((item, index) => {
                    const place = [item.posting_city, item.posting_country]
                      .filter(Boolean)
                      .join(", ");
                    const ago = agoText(item.posting_date);
                    return (
                      <tr
                        key={item.signal_id}
                        style={{
                          background: fresh.has(item.domain)
                            ? "rgb(34 197 94 / 0.12)"
                            : "transparent",
                          transition: "background 1.5s ease",
                        }}
                      >
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`Select ${item.domain}`}
                            checked={selected.has(item.domain)}
                            onChange={() => toggle(item.domain)}
                          />
                        </td>
                        <td>
                          <div className="row">
                            <Lm i={item.domain[0]?.toUpperCase()} c={(index % 6) + 1} size="xs" />
                            <span className="m" style={CELL_CLIP} title={item.domain}>
                              {item.domain}
                            </span>
                          </div>
                        </td>
                        <td>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={item.title}
                            style={{ ...CELL_CLIP, display: "block" }}
                          >
                            {cleanTitle(item.title)}
                          </a>
                          <span className="xs faint row" style={{ gap: 6, flexWrap: "wrap" }}>
                            {item.seniority ? <span className="tag">{item.seniority}</span> : null}
                            {item.workplace_type ? (
                              <span className="tag">{item.workplace_type}</span>
                            ) : null}
                            {place ? <span>{place}</span> : null}
                            {ago ? <span>{ago}</span> : null}
                          </span>
                        </td>
                        <td className="num">
                          <ScoreCell item={item} />
                        </td>
                        <td className="sm muted" style={CELL_CLIP} title={item.reasons.join(". ")}>
                          {item.reasons.join(". ")}
                        </td>
                        <td>
                          <RowAction
                            domain={item.domain}
                            companyId={companyIds.get(item.domain.toLowerCase())}
                            run={runs.find((run) => run.domain === item.domain)}
                            saved={saved.has(item.domain)}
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

export function DiscoverResultsPage() {
  const params = useSearchParams();
  const slug = params.get("slug");
  // A refresh link (?refresh=1) or the button skips the saved answer.
  const [refreshKey, setRefreshKey] = useState(params.get("refresh") ? 1 : 0);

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
    <Results
      key={`${slug}:${refreshKey}`}
      slug={slug}
      refreshKey={refreshKey}
      onRefresh={() => setRefreshKey((key) => key + 1)}
    />
  );
}
