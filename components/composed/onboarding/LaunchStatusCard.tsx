"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { AlertCircleIcon, CheckCircleIcon, SpinnerIcon } from "@/components/ui/Icons";
import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import { cleanRoleTitle } from "@/lib/companies";
import { plural } from "@/lib/format";
import { LANDING_EASE } from "@/lib/landing-motion";
import { USUAL_SCAN_SENTENCE } from "@/lib/match-scan";

import type { FirstMatchScan } from "./useFirstMatchScan";

function headline(scan: FirstMatchScan, elapsed: number): string {
  if (scan.status === "searching") return `Searching · ${elapsed}s`;
  if (scan.status === "matched") return `${scan.total} found`;
  if (scan.status === "empty") return "Nothing new";
  if (scan.status === "timedOut") return "Still running";
  return "Couldn't run";
}

const STAGE_LINE: Record<string, string> = {
  searching: "Searching job boards for openings that fit you.",
  ranking: "Checking that each opening is real and ranking them for you.",
  researching:
    "Reading each company's site, open roles, people and news, so your first look is complete.",
};

function StatusRow({ icon, title, line }: { icon: ReactNode; title: string; line: string }) {
  return (
    <div className="flex items-start gap-3.5 rounded-nest bg-surface-raised px-4 py-4">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-sans-bold text-ink">{title}</p>
        <p className="mt-1 text-sm text-ink-muted">{line}</p>
      </div>
    </div>
  );
}

/** What the real scan is doing right now, and the matches it found as they're revealed. */
export function LaunchStatusCard({ scan, revealed }: { scan: FirstMatchScan; revealed: number }) {
  const elapsed = useElapsedSeconds(scan.status === "searching" ? scan.startedAt : null);
  const spinner = (
    <span className="text-signal-teal">
      <SpinnerIcon />
    </span>
  );
  const alert = (
    <span className="text-error">
      <AlertCircleIcon />
    </span>
  );

  return (
    <Card padding="none" className="w-full p-2 text-left shadow-pop">
      <div className="utility-label flex justify-between gap-3 px-3.5 pb-2.5 pt-3 text-ink-faint">
        <span>Your first matches</span>
        <span role="status" aria-live="polite" className="text-ink-muted">
          {headline(scan, elapsed)}
        </span>
      </div>

      {scan.status === "searching" ? (
        <StatusRow
          icon={spinner}
          title={
            scan.stage === "researching" && scan.found
              ? `${scan.found === 1 ? "1 company fits" : `${scan.found} companies fit`} you. Researching now`
              : "Searching for companies that fit your profile"
          }
          line={`${STAGE_LINE[scan.stage ?? "searching"] ?? STAGE_LINE.searching} ${USUAL_SCAN_SENTENCE}.`}
        />
      ) : null}
      {scan.status === "empty" ? (
        <StatusRow
          icon={
            <span className="text-ink-faint">
              <CheckCircleIcon />
            </span>
          }
          title={scan.notes.length > 0 ? "No matches yet" : "No new matches today"}
          line={
            scan.notes.length > 0
              ? `${scan.notes.join(" ")} You can also research any company by its website from Research.`
              : "Nothing new fit your profile this time. You can run another scan or research any company by its website from Research."
          }
        />
      ) : null}
      {scan.status === "empty" && scan.suggestions.length > 0 ? (
        <div className="mt-0.5 rounded-nest bg-surface-raised px-4 py-4">
          <p className="text-sm font-sans-bold text-ink">What would help</p>
          <ul className="mt-2 grid gap-1.5 text-sm text-ink-muted">
            {scan.suggestions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {scan.status === "timedOut" ? (
        <StatusRow
          icon={spinner}
          title="Taking longer than expected"
          line="The scan may still be running. Anything it finds will show up in Companies."
        />
      ) : null}
      {scan.status === "failed" ? (
        <StatusRow
          icon={alert}
          title="The match scan couldn't run"
          line={`${scan.message} You can try again from Research.`}
        />
      ) : null}

      {scan.status === "matched" ? (
        <ul className="grid gap-0.5">
          <AnimatePresence initial={false}>
            {scan.companies.slice(0, revealed).map((company) => (
              <motion.li
                key={company.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: LANDING_EASE }}
              >
                <Link
                  href={`/companies/${company.id}`}
                  className="flex items-center gap-3.5 rounded-nest px-3.5 py-3 transition-colors duration-fast hover:bg-ink/5"
                >
                  <CompanyLogo logoUrl={company.logoUrl} seed={company.domain} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-sans-bold text-ink">
                      {company.name}
                      {company.name !== company.domain ? (
                        <span className="ml-2 font-sans text-xs text-ink-faint">
                          {company.domain}
                        </span>
                      ) : null}
                    </p>
                    <p className="line-clamp-2 text-sm text-ink-muted">
                      {company.roleTitle
                        ? cleanRoleTitle(company.roleTitle)
                        : "Matched to your profile"}
                    </p>
                  </div>
                  <span className="shrink-0 text-signal-teal">
                    <CheckCircleIcon />
                  </span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
          {scan.total > scan.companies.length ? (
            <li className="px-3.5 pb-2 pt-1 text-sm text-ink-muted">
              {scan.companies.length === 0
                ? `${plural(scan.total, "company", "companies")} matched. They're saved in Companies.`
                : `And ${scan.total - scan.companies.length} more, saved in Companies.`}
            </li>
          ) : null}
        </ul>
      ) : null}
    </Card>
  );
}
