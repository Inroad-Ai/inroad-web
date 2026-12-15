"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

import type { Notification } from "@/lib/api-client/client";
import { useNotifications } from "@/hooks/useNotifications";

import { Btn, Ic, Lm, Props, Tag, Views } from "../kit";

type Sort = "newest" | "company";

const SIGNAL_LABELS: Record<string, string> = {
  hiring_announcement: "Hiring",
  funding: "Funding",
  acquisition: "Acquisition",
  leadership_change: "Leadership",
  expansion: "Expansion",
  partnership: "Partnership",
  product_launch: "Launch",
  layoff: "Layoff",
};

const PROVIDER_LABELS: Record<string, string> = {
  hn_hiring: "Hacker News",
  hn_job_story: "Hacker News",
  first_party: "Company site",
  greenhouse: "Greenhouse",
  lever: "Lever",
  ashby: "Ashby",
  gdelt: "News",
};

const PROVIDER_TONES: Record<string, "" | "teal" | "amber" | "green"> = {
  hn_hiring: "amber",
  hn_job_story: "amber",
  first_party: "teal",
};

function label(map: Record<string, string>, key: string): string {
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

interface Posting {
  company: string;
  role: string;
  where: string[];
  pay: string | null;
  visa: string | null;
}

const PAY = /[$€£]\s?\d|\b\d+\s?k\b/i;
const VISA = /visa|sponsor|relocation/i;

/** Hiring posts arrive as one line in Hacker News's convention,
 * "Company | Role | Location | Type | Pay | URL". Intelligence stores it
 * whole, so the split happens here until it sends structured fields. */
function posting(item: Notification): Posting {
  const parts = item.title
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
  const name = (parts[0] ?? "").replace(/\(\s*https?:\/\/[^)]*\)/i, "").trim();
  const rest = parts.slice(2).filter((part) => !/^https?:\/\//i.test(part));
  const pay = rest.find((part) => PAY.test(part)) ?? null;
  const visa = rest.find((part) => part !== pay && VISA.test(part)) ?? null;
  return {
    company: name || company(item.domain),
    role: parts[1] ?? item.title,
    where: rest.filter((part) => part !== pay && part !== visa),
    pay,
    visa,
  };
}

const CLAMP = {
  display: "block",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

export function OpportunitiesPage() {
  const { items, hasMore, loading, loadingMore, error, loadMore, act } = useNotifications();
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const kinds = useMemo(() => {
    const seen = new Map<string, number>();
    for (const item of items) seen.set(item.signal_type, (seen.get(item.signal_type) ?? 0) + 1);
    return [...seen.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const needle = query.trim().toLowerCase();
  const shown = items
    .filter((item) => tab === "all" || item.signal_type === tab)
    .filter(
      (item) =>
        !needle ||
        `${item.title} ${item.domain} ${item.provider} ${item.reasons.join(" ")}`
          .toLowerCase()
          .includes(needle),
    )
    .slice()
    .sort((x, y) =>
      sort === "company"
        ? x.domain.localeCompare(y.domain)
        : new Date(y.created_at).getTime() - new Date(x.created_at).getTime(),
    );

  const hiddenCount = items.length - shown.length;
  const selected = shown.find((item) => item.id === selectedId) ?? null;
  const selectedIndex = selected ? shown.findIndex((item) => item.id === selected.id) : -1;
  const selectedPost = selected ? posting(selected) : null;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedId(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function open(item: Notification) {
    setSelectedId(item.id);
    if (!item.opened_at) void act(item, "opened");
  }

  function move(delta: number) {
    const target = shown[selectedIndex + delta];
    if (target) open(target);
  }

  function dismiss(item: Notification) {
    const index = shown.findIndex((row) => row.id === item.id);
    const fallback = shown[index + 1] ?? shown[index - 1] ?? null;
    setSelectedId(fallback ? fallback.id : null);
    void act(item, "dismissed");
  }

  return (
    <>
      <div>
        <h1 className="t">Opportunities</h1>
        <div className="sub">Everything that fits you, from every source, ranked.</div>
      </div>

      {kinds.length > 0 ? (
        <div style={{ marginTop: 22 }}>
          <Views
            items={[
              {
                l: "All",
                n: items.length,
                on: tab === "all",
                onSelect: () => {
                  setTab("all");
                  setSelectedId(null);
                },
              },
              ...kinds.map(([kind, count]) => ({
                l: label(SIGNAL_LABELS, kind),
                n: count,
                on: tab === kind,
                onSelect: () => {
                  setTab(kind);
                  setSelectedId(null);
                },
              })),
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
            placeholder="Search roles, companies, sources"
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
            <option value="newest" style={{ color: "initial" }}>
              Newest
            </option>
            <option value="company" style={{ color: "initial" }}>
              Company
            </option>
          </select>
        </label>
        <span className="sp" />
        <span className="sm faint">
          {shown.length} shown{hiddenCount > 0 ? `, ${hiddenCount} filtered out` : ""}
        </span>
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
              <th style={{ width: "16%" }}>Pay</th>
              <th style={{ width: "24%" }}>Why it matched</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((item) => {
              const post = posting(item);
              return (
                <tr
                  key={item.id}
                  className={item.id === selectedId ? "sel" : ""}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open ${post.role} at ${post.company}`}
                  onClick={() => open(item)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      open(item);
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <td>
                    <div className="row" style={{ minWidth: 0 }}>
                      <Lm i={post.company[0]} c={shade(item.domain)} size="xs" />
                      <div style={{ minWidth: 0 }}>
                        <span className="m" style={CLAMP} title={post.role}>
                          {post.role}
                        </span>
                        <span className="faint xs" style={CLAMP}>
                          {post.company} · {label(PROVIDER_LABELS, item.provider)} ·{" "}
                          {since(item.created_at)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="xs" style={CLAMP} title={post.where.join(" · ")}>
                      {post.where.join(" · ") || "Not stated"}
                    </span>
                    {post.visa ? (
                      <Tag tone={/\bno\b/i.test(post.visa) ? "rose" : "green"}>{post.visa}</Tag>
                    ) : null}
                  </td>
                  <td className={post.pay ? "m" : "faint"}>
                    <span style={CLAMP} title={post.pay ?? ""}>
                      {post.pay ?? "Not stated"}
                    </span>
                  </td>
                  <td>
                    <span className="row wrap" style={{ gap: 6 }}>
                      <Tag>{item.reasons[0] ?? "Matched your profile"}</Tag>
                      {item.reasons.length > 1 ? (
                        <span className="xs faint">+{item.reasons.length - 1}</span>
                      ) : null}
                    </span>
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 ? (
              <tr>
                <td colSpan={4} className="faint">
                  {loading
                    ? "Loading your matches."
                    : items.length === 0
                      ? "No matches yet. Turn on opportunity alerts in Settings and they appear here as companies start hiring."
                      : "Nothing matches. Clear the search or pick another tab."}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {hasMore ? (
        <div className="row" style={{ marginTop: 14 }}>
          <Btn kind="t" onClick={() => void loadMore()} disabled={loadingMore}>
            {loadingMore ? "Loading" : "Show older"}
          </Btn>
        </div>
      ) : null}

      {selected && selectedPost ? (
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
                aria-label="Previous opportunity"
                disabled={selectedIndex <= 0}
                onClick={() => move(-1)}
                style={{ transform: "rotate(-90deg)" }}
              >
                <Ic n="chev" size="s" />
              </button>
              <button
                type="button"
                className="faint"
                aria-label="Next opportunity"
                disabled={selectedIndex >= shown.length - 1}
                onClick={() => move(1)}
                style={{ transform: "rotate(90deg)", marginRight: 8 }}
              >
                <Ic n="chev" size="s" />
              </button>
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
              <Lm i={selectedPost.company[0]} c={shade(selected.domain)} size="xl" />
              <div>
                <h1 className="t" style={{ fontSize: 25 }}>
                  {selectedPost.role}
                </h1>
                <div className="sm muted" style={{ marginTop: 3 }}>
                  {selectedPost.company} · {selected.domain}
                </div>
              </div>
            </div>
            <div style={{ margin: "24px 0 22px" }}>
              <Props
                rows={[
                  ...(selectedPost.where.length > 0
                    ? ([
                        [
                          "Where",
                          <span key="w" className="row wrap" style={{ gap: 6 }}>
                            {selectedPost.where.map((detail) => (
                              <Tag key={detail}>{detail}</Tag>
                            ))}
                          </span>,
                          "pin",
                        ],
                      ] as [string, ReactNode, string?][])
                    : []),
                  ...(selectedPost.pay
                    ? ([["Pay", selectedPost.pay, "dollar"]] as [string, ReactNode, string?][])
                    : []),
                  ...(selectedPost.visa
                    ? ([
                        [
                          "Visa",
                          <Tag key="v" tone={/\bno\b/i.test(selectedPost.visa) ? "rose" : "green"}>
                            {selectedPost.visa}
                          </Tag>,
                          "flag",
                        ],
                      ] as [string, ReactNode, string?][])
                    : []),
                  ["Signal", label(SIGNAL_LABELS, selected.signal_type), "flag"],
                  ["Source", label(PROVIDER_LABELS, selected.provider), "eye"],
                  [
                    "Dated",
                    selected.event_start
                      ? new Date(selected.event_start).toLocaleDateString(undefined, {
                          month: "long",
                          year: "numeric",
                        })
                      : since(selected.created_at),
                    "clock",
                  ],
                ]}
              />
            </div>
            <div className="hair" />
            <div style={{ marginTop: 20 }}>
              <div className="b" style={{ marginBottom: 10 }}>
                Why it matched
              </div>
              {selected.reasons.map((reason) => (
                <div key={reason} className="row" style={{ padding: "5px 0" }}>
                  <span className="green">
                    <Ic n="check" size="s" />
                  </span>
                  <span className="sm">{reason}</span>
                </div>
              ))}
            </div>
            {selected.excerpt ? (
              <div style={{ marginTop: 22 }}>
                <div className="b" style={{ marginBottom: 10 }}>
                  From the post
                </div>
                <div className="sm" style={{ lineHeight: 1.7 }}>
                  {selected.excerpt}
                </div>
              </div>
            ) : null}
            {selected.evidence && selected.evidence.length > 0 ? (
              <div style={{ marginTop: 22 }}>
                <div className="b" style={{ marginBottom: 10 }}>
                  Other signals about this company
                </div>
                {selected.evidence.map((signal) => (
                  <a
                    key={signal.url}
                    className="row"
                    style={{ padding: "6px 0" }}
                    href={signal.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Tag>{label(SIGNAL_LABELS, signal.signal_type)}</Tag>
                    <span className="sm" style={{ flex: 1 }}>
                      {signal.title}
                    </span>
                    <span className="xs faint">{signal.happened_on}</span>
                  </a>
                ))}
              </div>
            ) : null}
            <div className="row" style={{ marginTop: 24 }}>
              <a className="btn p" href={selected.url} target="_blank" rel="noreferrer">
                Open the post
                <Ic n="arrow" size="s" />
              </a>
              <Btn kind="t" onClick={() => dismiss(selected)}>
                Not interested
              </Btn>
            </div>
          </aside>
        </>
      ) : null}
    </>
  );
}
