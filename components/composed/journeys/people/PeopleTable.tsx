"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Claim } from "@/components/composed/workspace/Claim";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { DataTable } from "@/components/ui/DataTable";
import { useMessages } from "@/lib/workspace/messages";
import { bestWarm } from "@/lib/workspace/people-state";
import type { Person } from "@/lib/workspace/types";

const COLUMNS = [
  { key: "select", label: "" },
  { key: "person", label: "Person" },
  { key: "share", label: "What you share", className: "hidden lg:table-cell" },
  { key: "path", label: "Warm path", className: "hidden xl:table-cell" },
  { key: "way", label: "Best way", className: "hidden md:table-cell" },
  { key: "where", label: "Where it is" },
  { key: "actions", label: "" },
];

export function PeopleTable({
  people,
  isSelected,
  onSelect,
  saved,
  onSave,
}: {
  people: Person[];
  isSelected: (id: string) => boolean;
  onSelect: (id: string) => void;
  saved: string[];
  onSave: (id: string) => void;
}) {
  const router = useRouter();
  const { byPerson } = useMessages();
  const rows = people.map((p) => ({
    id: p.id,
    onOpen: () => router.push(`/contacts/${p.id}`, { scroll: false }),
    cells: {
      select: (
        <Checkbox
          aria-label={`Select ${p.name}`}
          checked={isSelected(p.id)}
          onChange={() => onSelect(p.id)}
        />
      ),
      person: (
        <div className="flex items-center gap-3">
          <Avatar name={p.name} size="sm" />
          <div className="min-w-0">
            <Link
              href={`/contacts/${p.id}`}
              scroll={false}
              onClick={(event) => event.stopPropagation()}
              className="font-sans-semibold text-ink hover:underline"
            >
              {p.name}
            </Link>
            <p className="text-xs text-ink-muted">{p.headline}</p>
          </div>
        </div>
      ),
      share: <p className="line-clamp-2 max-w-md">{p.why[0] ? <Claim claim={p.why[0]} /> : ""}</p>,
      path: <span className="text-ink-muted">{bestWarm(p)?.strength ?? ""}</span>,
      way: p.email ? (
        <span className="flex flex-wrap items-center gap-2">
          <span className="break-all text-ink">{p.email.address}</span>
          <EmailStatusBadge status={p.email.status} provider={p.email.provider} />
        </span>
      ) : (
        <span className="text-ink-muted">Not looked up</span>
      ),
      where: <Badge tone="neutral">{byPerson(p.id)?.status ?? "New"}</Badge>,
      actions: (
        <Button
          size="xs"
          variant="quiet"
          onClick={() => onSave(p.id)}
          aria-pressed={saved.includes(p.id)}
        >
          {saved.includes(p.id) ? "Saved" : "Save"}
        </Button>
      ),
    },
  }));
  return <DataTable columns={COLUMNS} rows={rows} />;
}
