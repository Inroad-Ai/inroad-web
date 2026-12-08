"use client";

import Link from "next/link";

import { useProfile } from "@/hooks/useProfile";
import { useTodayQueue } from "@/hooks/useTodayQueue";
import { formatAmountUsd, plural } from "@/lib/format";

import { PageNotice } from "../../PageNotice";
import { deriveOverviewMetrics } from "../../overview/overview-metrics";
import { useOverviewData } from "../../overview/useOverviewData";
import { useRecentlyFunded } from "../../overview/useRecentlyFunded";
import { TodayFirstRunPage } from "./TodayFirstRunPage";
import { TodaySkeleton } from "../../today/TodaySkeleton";
import { formatToday, greetingFor } from "../../today/today-greeting";
import { FindCompaniesActions } from "../../research/FindCompaniesActions";
import { Btn, Ic, Lm, Section, Tag } from "../kit";
import { TodayTriage } from "./TodayTriage";

const SHOWN_STAGES = ["researched", "contacted", "responded", "interviewing"];
const FUNDED_SHOWN = 4;

export function TodayPage() {
  const { state, stats, message, followUps, insights } = useOverviewData();
  const { profile } = useProfile();
  const funded = useRecentlyFunded();
  const queue = useTodayQueue();

  if (state === "loading") return <TodaySkeleton />;
  if (state === "error") return <PageNotice isError>{message}</PageNotice>;
  if (state === "empty") return <TodayFirstRunPage name={profile?.first_name} />;
  if (!stats) return null;

  const metrics = deriveOverviewMetrics(stats);
  const waiting = queue.items.length;
  const funnel = metrics.funnel.filter((row) => SHOWN_STAGES.includes(row.stage));
  const now = new Date();
  const name = profile?.first_name;

  return (
    <div style={{ maxWidth: 1080 }}>
      <div style={{ minWidth: 0 }}>
        <div className="muted sm" style={{ marginBottom: 10 }}>
          {formatToday(now)}
        </div>
        <h1 className="t" style={{ fontSize: 36 }}>
          {greetingFor(now)}
          {name ? `, ${name}.` : "."}
        </h1>
        <div className="sub">
          {waiting > 0
            ? "Here is what is worth doing today. Everything else can wait."
            : "Nothing is waiting on you right now."}
        </div>
        {waiting > 0 ? (
          <div style={{ marginTop: 18 }}>
            <FindCompaniesActions />
          </div>
        ) : null}

        <Section title="Today" style={{ marginTop: 28 }}>
          {queue.loading ? (
            <p className="sm muted">Loading what is waiting on you.</p>
          ) : queue.error ? (
            <p className="sm rose">{queue.error}</p>
          ) : waiting === 0 ? (
            <div style={{ padding: "12px 0" }}>
              <p className="sm muted" style={{ marginBottom: 14 }}>
                You are caught up
                {queue.snoozed > 0 ? `, with ${queue.snoozed} snoozed for later` : ""}. Find
                companies that fit your profile, or research one yourself.
              </p>
              <FindCompaniesActions />
            </div>
          ) : (
            <TodayTriage items={queue.items} onChange={queue.change} />
          )}
          {queue.actionError ? (
            <p className="sm rose" style={{ marginTop: 10 }}>
              {queue.actionError}
            </p>
          ) : null}
          {queue.undo ? (
            <div className="sm muted row" style={{ marginTop: 10, gap: 10 }}>
              {queue.undo.change === "snoozed" ? "Snoozed." : "Marked done."}
              <Btn kind="sm" onClick={() => void queue.undoLast()}>
                Undo
              </Btn>
            </div>
          ) : null}
        </Section>

        {funded.length > 0 ? (
          <Section title="New for you" right={<Link href="/research">Find more</Link>}>
            <div className="list">
              {funded.slice(0, FUNDED_SHOWN).map((company) => {
                const companyName = company.company_name ?? company.domain;
                const raised = [company.stage, formatAmountUsd(company.amount_usd)]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <div key={`${company.domain}-${company.announced_on}`}>
                    <Lm i={companyName[0]?.toUpperCase()} c={(companyName.length % 6) + 1} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="m">
                        {company.company_id ? (
                          <Link href={`/companies/${company.company_id}`}>{companyName}</Link>
                        ) : (
                          companyName
                        )}
                      </div>
                      <div className="xs faint" style={{ marginTop: 1 }}>
                        {[company.best_role.title, raised || "Raised funding"].join(" · ")}
                      </div>
                    </div>
                    {company.best_role.match.band === "strong" ? (
                      <Tag tone="green">Strong</Tag>
                    ) : null}
                    <span className="green m" style={{ width: 44, textAlign: "right" }}>
                      {company.best_role.match.score}%
                    </span>
                  </div>
                );
              })}
            </div>
          </Section>
        ) : null}

        <Section title="Your pipeline" right={<Link href="/companies/pipeline">Open stages</Link>}>
          <div className="row" style={{ gap: 0, alignItems: "flex-end" }}>
            {funnel.map((row, i) => (
              <div
                key={row.stage}
                className="row"
                style={{ gap: 0, alignItems: "flex-end", flex: 1 }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-.03em" }}>
                    {row.count}
                  </div>
                  <div className="xs faint">{row.label}</div>
                </div>
                {i < funnel.length - 1 ? (
                  <span className="faint" style={{ padding: "0 6px 14px" }}>
                    <Ic n="chev" size="s" />
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          <div className="sm muted" style={{ marginTop: 12 }}>
            {metrics.outreachBase > 0 ? (
              <>
                Response rate <b className="green">{metrics.responseRate}%</b>.{" "}
              </>
            ) : (
              "Reach out to your first company to start tracking replies. "
            )}
            {`${plural(stats.total_companies, "company", "companies")} saved${
              insights?.fitting_roles
                ? `, ${plural(insights.fitting_roles, "role fits", "roles fit")} you`
                : ""
            }. `}
            {followUps.length > 0
              ? `${plural(followUps.length, "company is", "companies are")} waiting on you.`
              : null}
          </div>
        </Section>
      </div>
    </div>
  );
}
