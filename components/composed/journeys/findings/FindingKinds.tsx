"use client";

import { Chip } from "@/components/ui/Chip";
import type { FindingKind, SeenFinding } from "@/lib/journeys/research";

const KINDS: { kind: FindingKind; label: string }[] = [
  { kind: "person", label: "People" },
  { kind: "company", label: "Companies" },
  { kind: "other", label: "Other" },
];

/** Shows only people, companies or the rest. Nothing when all results are of one kind. */
export function FindingKinds({
  items,
  only,
  onChange,
}: {
  items: SeenFinding[];
  only: FindingKind | null;
  onChange: (kind: FindingKind | null) => void;
}) {
  const kinds = KINDS.map((k) => ({ ...k, n: items.filter((f) => f.kind === k.kind).length }));
  const filters = kinds.filter((k) => k.n > 0);
  if (filters.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Show only">
      <Chip selected={only === null} onClick={() => onChange(null)}>
        All {items.length}
      </Chip>
      {filters.map((k) => (
        <Chip key={k.kind} selected={only === k.kind} onClick={() => onChange(k.kind)}>
          {k.label} {k.n}
        </Chip>
      ))}
    </div>
  );
}
