"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { EvidenceChip } from "@/components/composed/outreach/EvidenceChip";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { Notice } from "@/components/ui/Notice";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { FIT_BAND_LABEL, fitBand, type FitBand } from "@/lib/data/meet-people-view";

import { bestWay, whereItIs } from "./meet-row";
import { MeetPersonActions } from "./MeetPersonActions";

const COLUMNS = [
  { key: "person", label: "Person" },
  { key: "share", label: "What you share", className: "hidden lg:table-cell" },
  { key: "match", label: "Match", className: "whitespace-nowrap" },
  { key: "way", label: "Best way", className: "hidden xl:table-cell" },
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
  const hrefOf = (id: string) => `/contacts/${id}${search ? `?${search}` : ""}`;

  const rows = people.map((person) => {
    const band = fitBand(person.fit);
    const where = whereItIs(person);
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
        share: <p className="line-clamp-2 max-w-md text-ink">{person.why ?? ""}</p>,
        match:
          band && person.fit != null ? (
            <Badge tone={BAND_TONE[band]}>
              {FIT_BAND_LABEL[band]} · {person.fit}
            </Badge>
          ) : null,
        way: <span className="text-ink-muted">{bestWay(person)}</span>,
        where: <Badge tone={where.tone}>{where.label}</Badge>,
        menu: <MeetPersonActions person={person} goalId={goalId} onError={setError} />,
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
