"use client";

import { useEffect, useMemo, useState } from "react";

import type { Opportunity } from "@/lib/api-client/client";
import { useOpportunities } from "@/hooks/useOpportunities";

import { Ic, Lm, Props, Tag, Views } from "../kit";

type Sort = "best" | "newest";

const PROVIDER_LABELS: Record<string, string> = {
  greenhouse: "Greenhouse",
  lever: "Lever",
  ashby: "Ashby",
  workday: "Workday",
  icims: "iCIMS",
  smartrecruiters: "SmartRecruiters",
  workable: "Workable",
  recruitee: "Recruitee",
};

const WORKPLACE_LABELS: Record<string, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "Onsite",
};

function label(map: Record<string, string>, key: string | null | undefined): string | null {
  if (!key) return null;
  return map[key] ?? key.replace(/_/g, " ");
}

function since(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "1d";
  if (days < 30) return `${days}d`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Stable per company, so a company keeps its colour between loads. */
function shade(domain: string): number {
  let total = 0;
  for (const character of domain) total += character.charCodeAt(0);
  return (total % 5) + 1;
}

function company(domain: string): string {
  return domain.replace(/^www\./, "").replace(/\.[a-z.]+$/, "");
}

function wanted(item: Opportunity): number {
  return item.relevance.matched.length + item.relevance.missing.length;
}

function where(item: Opportunity): string {
  const place = item.locations.join(" · ");
  const workplace = label(WORKPLACE_LABELS, item.workplace_type);
  if (place && workplace) return `${workplace} · ${place}`;
  return place || workplace || "Not stated";
}

const CLAMP = {
  display: "block",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

export function OpportunitiesPage() {
  const { page, loading, error } = useOpportunities();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("best");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState("all");

  const items = useMemo(() => page?.items ?? [], [page]);
  const rated = useMemo(() => items.filter((item) => item.relevance.stated), [items]);
  const unrated = useMemo(() => items.filter((item) => !item.relevance.stated), [items]);

  const needle = query.trim().toLowerCase();
  const pool = tab === "rated" ? rated : tab === "unrated" ? unrated : items;
  const shown = pool
    .filter(
      (item) =>
        !needle ||
        `${item.title} ${item.domain} ${item.relevance.matched.join(" ")}`
          .toLowerCase()
          .includes(needle),
    )
    .slice()
    .sort((x, y) =>
      sort === "newest"
        ? new Date(y.first_seen_at).getTime() - new Date(x.first_seen_at).getTime()
        : y.score - x.score,
    );

  const selected = shown.find((item) => item.job_id === selectedId) ?? null;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedId(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div>
        <h1 className="t">Opportunities</h1>
        <div className="sub">Everything that fits you, from every source, ranked.</div>
      </div>

      {items.length > 0 ? (
        <div style={{ marginTop: 22 }}>
          <Views
            items={[
              { l: "All", n: items.length, on: tab === "all", onSelect: () => setTab("all") },
              {
                l: "Relevance shown",
                n: rated.length,
                on: tab === "rated",
                onSelect: () => setTab("rated"),
              },
              {
                l: "Not stated",
                n: unrated.length,
                on: tab === "unrated",
                onSelect: () => setTab("unrated"),
              },
            ]}
          />
        </div>
      ) : null}

      <div className="row wrap" style={{ margin: "14px 0 6px", gap: 14 }}>
        <label className="field" style={{ height: 34, width: 260, maxWidth: "100%" }}>
          <Ic n="search" size="xs" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search roles, companies, technologies"
            aria-label="Search opportunities"
            style={{
              background: "none",
              border: 0,
              outline: 0,
              color: "inherit",
              font: "inherit",
              width: "100%",
            }}
          />
        </label>
        <label className="sm muted">
          Sort{" "}
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            aria-label="Sort opportunities"
            style={{
              background: "transparent",
              color: "rgb(var(--color-ink))",
              border: 0,
              font: "inherit",
            }}
          >
            <option value="best" style={{ color: "initial" }}>
              Best match
            </option>
            <option value="newest" style={{ color: "initial" }}>
              Newest
            </option>
          </select>
        </label>
        <span className="sp" />
        <span className="sm faint">{shown.length} shown</span>
      </div>

      {error ? (
        <div className="sm rose" style={{ marginBottom: 10 }}>
          {error}
        </div>
      ) : null}

      <div className="tablewrap">
        <table className="t" style={{ tableLayout: "fixed", width: "100%" }}>
          <thead>
            <tr>
              <th style={{ width: "34%" }}>Role</th>
              <th style={{ width: "26%" }}>Where</th>
              <th style={{ width: "28%" }}>Your technologies</th>
              <th style={{ width: "12%" }}>Found</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((item) => (
              <tr
                key={item.job_id}
                className={item.job_id === selectedId ? "sel" : ""}
                tabIndex={0}
                role="button"
                aria-label={`Open ${item.title} at ${company(item.domain)}`}
                onClick={() => setSelectedId(item.job_id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedId(item.job_id);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <td>
                  <div className="row" style={{ minWidth: 0 }}>
                    <Lm i={company(item.domain)[0]} c={shade(item.domain)} size="xs" />
                    <div style={{ minWidth: 0 }}>
                      <span className="m" style={CLAMP} title={item.title}>
                        {item.title}
                      </span>
                      <span className="faint xs" style={CLAMP}>
                        {company(item.domain)}
                        {label(PROVIDER_LABELS, item.provider)
                          ? ` · ${label(PROVIDER_LABELS, item.provider)}`
                          : ""}
                      </span>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="xs" style={CLAMP} title={where(item)}>
                    {where(item)}
                  </span>
                </td>
                <td>
                  {item.relevance.stated ? (
                    <div style={{ minWidth: 0 }}>
                      <span className="m green">
                        {item.relevance.matched.length} of {wanted(item)}
                      </span>{" "}
                      <span
                        className="xs faint"
                        style={CLAMP}
                        title={item.relevance.matched.join(", ")}
                      >
                        {item.relevance.matched.join(", ") || "none of them"}
                      </span>
                    </div>
                  ) : (
                    <span className="xs faint">Not stated</span>
                  )}
                </td>
                <td className="faint">{since(item.first_seen_at)}</td>
              </tr>
            ))}
            {shown.length === 0 ? (
              <tr>
                <td colSpan={4} className="faint">
                  {loading
                    ? "Loading your opportunities."
                    : items.length === 0
                      ? "Nothing yet. Add your target roles and skills to your profile, and jobs appear here as companies post them."
                      : "Nothing matches. Clear the search or pick another tab."}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {page && page.near_misses.length > 0 ? (
        <div style={{ marginTop: 26 }}>
          <div className="b" style={{ marginBottom: 4 }}>
            Close, but not quite
          </div>
          <div className="sm faint" style={{ marginBottom: 10 }}>
            These matched everything except one thing.
          </div>
          {page.near_misses.map((miss) => (
            <a
              key={miss.job_id}
              className="row"
              style={{ padding: "7px 0" }}
              href={miss.url}
              target="_blank"
              rel="noreferrer"
            >
              <Lm i={company(miss.domain)[0]} c={shade(miss.domain)} size="xs" />
              <span className="sm" style={{ flex: 1, minWidth: 0, ...CLAMP }}>
                {miss.title} <span className="faint xs">{company(miss.domain)}</span>
              </span>
              <Tag tone="amber">{miss.reason}</Tag>
            </a>
          ))}
        </div>
      ) : null}

      {page ? (
        <div className="xs faint" style={{ marginTop: 18 }}>
          Looked at {page.considered} postings; {page.passed_gates} matched your role, location and
          level.
        </div>
      ) : null}

      {selected ? (
        <>
          <button
            type="button"
            aria-label="Close details"
            tabIndex={-1}
            onClick={() => setSelectedId(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 25,
              background: "transparent",
              cursor: "default",
            }}
          />
          <aside className="peek" aria-label={selected.title}>
            <div className="row" style={{ marginBottom: 18 }}>
              <button
                type="button"
                className="faint row"
                style={{ gap: 8 }}
                onClick={() => setSelectedId(null)}
              >
                <Ic n="arrow" size="s" />
                <span className="sm">Opportunities</span>
              </button>
              <span className="sp" />
              <button
                type="button"
                className="faint"
                aria-label="Close"
                onClick={() => setSelectedId(null)}
              >
                <Ic n="x" size="s" />
              </button>
            </div>
            <div className="row" style={{ gap: 16, marginBottom: 6 }}>
              <Lm i={company(selected.domain)[0]} c={shade(selected.domain)} size="xl" />
              <div>
                <h1 className="t" style={{ fontSize: 25 }}>
                  {selected.title}
                </h1>
                <div className="sm muted" style={{ marginTop: 3 }}>
                  {company(selected.domain)} · {selected.domain}
                </div>
              </div>
            </div>
            <div style={{ margin: "24px 0 22px" }}>
              <Props
                rows={[
                  ["Where", where(selected), "pin"],
                  ...(selected.place
                    ? ([["Open to you", selected.place, "check"]] as [string, string, string][])
                    : []),
                  ["Source", label(PROVIDER_LABELS, selected.provider) ?? selected.provider, "eye"],
                  ["Found", since(selected.first_seen_at), "clock"],
                ]}
              />
            </div>
            <div className="hair" />
            {selected.relevance.stated ? (
              <>
                <div style={{ marginTop: 20 }}>
                  <div className="b" style={{ marginBottom: 10 }}>
                    You have {selected.relevance.matched.length} of {wanted(selected)}
                  </div>
                  <span className="row wrap" style={{ gap: 6 }}>
                    {selected.relevance.matched.map((skill) => (
                      <Tag key={skill} tone="green" icon="check">
                        {skill}
                      </Tag>
                    ))}
                    {selected.relevance.matched.length === 0 ? (
                      <span className="sm faint">None of them.</span>
                    ) : null}
                  </span>
                </div>
                {selected.relevance.missing.length > 0 ? (
                  <div style={{ marginTop: 20 }}>
                    <div className="b" style={{ marginBottom: 10 }}>
                      The posting also asks for
                    </div>
                    <span className="row wrap" style={{ gap: 6 }}>
                      {selected.relevance.missing.map((skill) => (
                        <Tag key={skill} tone="amber">
                          {skill}
                        </Tag>
                      ))}
                    </span>
                  </div>
                ) : null}
              </>
            ) : (
              <div style={{ marginTop: 20 }}>
                <div className="b" style={{ marginBottom: 6 }}>
                  Relevance not stated
                </div>
                <div className="sm faint">
                  This posting does not say which technologies it wants, so there is nothing to
                  compare against your profile.
                </div>
              </div>
            )}
            <div className="row" style={{ marginTop: 24 }}>
              <a className="btn p" href={selected.url} target="_blank" rel="noreferrer">
                Open the posting
                <Ic n="arrow" size="s" />
              </a>
            </div>
          </aside>
        </>
      ) : null}
    </>
  );
}
