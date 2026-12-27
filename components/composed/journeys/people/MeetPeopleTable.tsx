"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { EvidenceChip } from "@/components/composed/outreach/EvidenceChip";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { FIT_BAND_LABEL, fitBand, type FitBand } from "@/lib/data/meet-people-view";

import { reachOf } from "@/lib/data/email-rule";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { safeHref } from "@/lib/safe-href";

import { whereItIs } from "./meet-row";
import { MeetPersonActions } from "./MeetPersonActions";

const COLUMNS = [
  { key: "person", label: "Person" },
  { key: "share", label: "Why you two", className: "hidden lg:table-cell" },
  { key: "match", label: "Match", className: "whitespace-nowrap" },
  { key: "open", label: "Open to talk", className: "hidden 2xl:table-cell" },
  { key: "way", label: "How to reach", className: "hidden md:table-cell" },
  { key: "where", label: "Where it is", className: "hidden sm:table-cell" },
  { key: "menu", label: "" },
];

const BAND_TONE: Record<FitBand, "success" | "teal" | "neutral"> = {
  strong: "success",
  good: "teal",
  possible: "neutral",
};

export function MeetPeopleTable({ people, goalId }: { people: MeetPerson[]; goalId?: string }) {
  const router = useRouter();
  const search = useSearchParams().toString();
  const [error, setError] = useState<string | null>(null);
  const finders = useEmailFinders();
  const hrefOf = (id: string) => `/contacts/${id}${search ? `?${search}` : ""}`;

  const rows = people.map((person) => {
    const band = fitBand(person.fit);
    const where = whereItIs(person);
    const reach = reachOf(person);
    const reachHref = safeHref(reach.href);
    return {
      id: person.id,
      onOpen: () => router.push(hrefOf(person.id), { scroll: false }),
      cells: {
        person: (
          <div className="flex items-center gap-3">
            <Avatar name={person.name} size="sm" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2">
                <Link
                  href={hrefOf(person.id)}
                  scroll={false}
                  onClick={(event) => event.stopPropagation()}
                  className="font-sans-semibold text-ink hover:underline"
                >
                  {person.name}
                </Link>
                <EvidenceChip evidence={person.evidence} />
              </p>
              <p className="text-xs text-ink-muted">
                {[person.title, person.org].filter(Boolean).join(", ")}
              </p>
            </div>
          </div>
        ),
        share: (
          <div className="max-w-md">
            {person.common_ground?.length ? (
              <p className="line-clamp-2 text-ink">{person.common_ground[0]?.text}</p>
            ) : (
              <p className="text-ink-muted">Nothing in common found yet</p>
            )}
            {/* The column with this answer needs a wide screen. */}
            {person.open_to_talk ? (
              <p className="text-xs text-ink-muted 2xl:hidden">Says they are open to talk</p>
            ) : null}
          </div>
        ),
        match:
          band && person.fit != null ? (
            <Badge tone={BAND_TONE[band]}>
              {FIT_BAND_LABEL[band]} · {person.fit}
            </Badge>
          ) : null,
        open: (
          <span className={person.open_to_talk ? "text-ink" : "text-ink-muted"}>
            {person.open_to_talk ? "Says so" : "Not known"}
          </span>
        ),
        way: reachHref ? (
          <TextLink href={reachHref} external>
            {reach.label}
          </TextLink>
        ) : (
          <span className="text-ink-muted">{reach.label}</span>
        ),
        where: <Badge tone={where.tone}>{where.label}</Badge>,
        menu: (
          <MeetPersonActions person={person} goalId={goalId} finders={finders} onError={setError} />
        ),
      },
    };
  });

  return (
    <div className="grid gap-2">
      {error ? <Notice boxed>{error}</Notice> : null}
      <DataTable columns={COLUMNS} rows={rows} />
    </div>
  );
}
