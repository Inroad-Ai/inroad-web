"use client";

import Link from "next/link";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Provenance, type ProvenanceKind } from "@/components/ui/Provenance";
import type { Company, HiringLevel } from "@/lib/workspace/types";
import { HIRING_TEXT } from "@/lib/workspace/types";

import { SaveButton, companyItem } from "./Trail";

/** No mark when hiring is not known: a badge would only repeat the sentence. */
const HIRING_MARK: Record<HiringLevel, ProvenanceKind | null> = {
  verified: "verified",
  post: "signal",
  signal: "signal",
  growth: "inferred",
  unknown: null,
};

/** One researched company with its hiring wording, source mark and a Save button. */
export function CompanyRow({ company }: { company: Company }) {
  const { level, detail } = company.hiring;
  const mark = HIRING_MARK[level];
  return (
    <li className="flex flex-wrap items-start justify-between gap-3 p-4">
      <div className="flex min-w-0 max-w-xl items-start gap-3">
        <CompanyLogo logoUrl={null} seed={company.name} size="md" />
        <div className="min-w-0">
          <Link
            href={`/companies/${company.id}`}
            className="font-sans-semibold text-ink underline underline-offset-4"
          >
            {company.name}
          </Link>
          <p className="mt-1 text-sm text-ink-muted">{company.oneLiner}</p>
          <p className="mt-1 text-xs text-ink-faint">
            {[company.city, company.size, company.stage].filter(Boolean).join(", ")}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink">
            <span>
              {detail ?? (level === "unknown" ? "Hiring not known yet" : HIRING_TEXT[level])}
            </span>
            {mark ? <Provenance kind={mark} /> : null}
          </p>
        </div>
      </div>
      <SaveButton item={companyItem(company.id, company.name)} size="xs" />
    </li>
  );
}
