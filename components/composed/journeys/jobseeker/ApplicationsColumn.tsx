"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { fetchCompanies, updateCompanyStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { companyDisplayName } from "@/lib/company-brief";
import { invalidate, useLive } from "@/lib/data/use-live";
import { listDate } from "@/lib/founder/customers";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/types/company";
import { STAGE_HINTS, STAGE_WORDS } from "@/lib/workspace/stage-words";

export function ApplicationsColumn({ stage }: { stage: PipelineStage }) {
  const [problem, setProblem] = useState(false);
  const list = useLive(
    (token, signal) =>
      fetchCompanies({ stage, sort: "updated_desc", page: 1, pageSize: 20 }, token, signal),
    `companies-board:${stage}`,
  );
  const data = list.status === "ready" ? list.data : null;

  async function move(id: string, next: PipelineStage) {
    setProblem(false);
    try {
      await updateCompanyStage(id, next, await requireAccessToken());
      invalidate("compan");
    } catch {
      setProblem(true);
    }
  }

  return (
    <section className="rounded-card bg-surface-raised p-3" aria-label={STAGE_WORDS[stage]}>
      <h2 className="flex items-baseline gap-2 text-sm font-sans-semibold text-ink">
        {STAGE_WORDS[stage]}
        {data ? <span className="text-xs text-ink-muted">{data.total}</span> : null}
      </h2>
      <p className="mb-3 text-xs text-ink-muted">{STAGE_HINTS[stage]}</p>
      {problem ? <Notice boxed>Could not move that job. Try again.</Notice> : null}
      {list.status === "loading" ? <Skeleton className="h-24 w-full rounded-md" /> : null}
      {list.status === "error" ? (
        <div className="text-sm text-ink-muted">
          Could not load.{" "}
          <Button size="xs" variant="ghost" onClick={list.reload}>
            Try again
          </Button>
        </div>
      ) : null}
      {data && data.items.length === 0 ? (
        <p className="text-sm text-ink-muted">Nothing here</p>
      ) : null}
      <ul className="grid gap-2">
        {data?.items.map((row) => {
          const name = companyDisplayName(row);
          return (
            <li key={row.id} className="rounded-card border border-line bg-paper p-3 text-sm">
              <div className="flex items-center gap-2">
                <CompanyLogo logoUrl={row.logo_url ?? null} seed={row.domain} size="xs" />
                <Link
                  href={`/companies/${row.id}?from=applications`}
                  scroll={false}
                  className="min-w-0 break-words font-sans-semibold text-ink hover:underline"
                >
                  {name}
                </Link>
              </div>
              {row.matched_role_title ? (
                <p className="mt-1 text-ink-muted">{row.matched_role_title}</p>
              ) : null}
              <p className="mt-1 text-xs text-ink-muted">
                {row.contacted_at
                  ? `Contacted ${listDate(row.contacted_at) ?? ""}`
                  : `Updated ${listDate(row.updated_at) ?? ""}`}
              </p>
              <Select
                aria-label={`Move ${name}`}
                className="mt-2 w-full"
                value={row.stage}
                onChange={(event) => void move(row.id, event.target.value as PipelineStage)}
              >
                {PIPELINE_STAGES.map((id) => (
                  <option key={id} value={id}>
                    {STAGE_WORDS[id]}
                  </option>
                ))}
              </Select>
            </li>
          );
        })}
      </ul>
      {data && data.total > data.items.length ? (
        <p className="mt-2 text-sm">
          <TextLink href={`/companies?stage=${stage}`}>See all {data.total}</TextLink>
        </p>
      ) : null}
    </section>
  );
}
