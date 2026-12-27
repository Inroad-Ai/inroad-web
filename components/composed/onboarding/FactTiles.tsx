"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Provenance, type ProvenanceKind } from "@/components/ui/Provenance";
import type { PrefillRow } from "@/lib/api-client/pending-paths";
import { ROW_LABELS } from "@/lib/onboarding/intake";
import { rowSourceLabel } from "@/lib/onboarding/summary";

const BASE_KEYS: PrefillRow["key"][] = [
  "company",
  "role",
  "location",
  "linkedin",
  "github",
  "website",
];

const KIND: Record<PrefillRow["source"], ProvenanceKind> = {
  public: "public",
  connected: "connected",
  told: "told",
  unknown: "unknown",
};

/** What was found, one tile each on a wide screen and one row each on a phone. Each can
 * be changed, removed or added. */
export function FactTiles({
  rows,
  onChange,
}: {
  rows: PrefillRow[];
  onChange: (rows: PrefillRow[]) => void;
}) {
  const [editing, setEditing] = useState<PrefillRow["key"] | null>(null);
  const [value, setValue] = useState("");
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const keys = [...BASE_KEYS, ...rows.map((r) => r.key).filter((k) => !BASE_KEYS.includes(k))];

  function setRow(key: PrefillRow["key"], next: string | null) {
    const rest = rows.filter((row) => row.key !== key);
    onChange(next ? [...rest, { key, value: next, source: "told", basis: "told" }] : rest);
    setEditing(null);
  }

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-3">
      {keys.map((key) => {
        const row = byKey.get(key);
        const label = ROW_LABELS[key] ?? key;
        const shown = row?.value?.trim();
        if (editing === key) {
          return (
            <li
              key={key}
              className="border-b border-line py-2 sm:col-span-2 sm:rounded-card sm:border sm:p-3 lg:col-span-3"
            >
              <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  setRow(key, value.trim() || null);
                }}
              >
                <Input
                  autoFocus
                  aria-label={label}
                  className="min-w-0 flex-1 max-sm:text-base"
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                />
                <Button type="submit" size="md">
                  Save
                </Button>
                {shown ? (
                  <Button variant="ghost" size="md" onClick={() => setRow(key, null)}>
                    Remove
                  </Button>
                ) : null}
                <Button variant="ghost" size="md" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              </form>
            </li>
          );
        }
        return (
          <li
            key={key}
            className="grid min-w-0 grid-cols-checklist items-center gap-2 border-b border-line py-1.5 sm:flex sm:flex-col sm:items-start sm:gap-1 sm:rounded-card sm:border sm:px-3 sm:py-2.5"
          >
            <span className="text-xs text-ink-muted">{label}</span>
            <span
              className={`min-w-0 break-words text-sm ${
                shown ? "font-sans-semibold text-ink" : "text-ink-faint"
              }`}
            >
              {shown ?? "Not found"}
            </span>
            <span className="flex flex-wrap items-center justify-end gap-1 sm:justify-start">
              {row && shown ? (
                <Provenance kind={KIND[row.source]} label={rowSourceLabel(row)} />
              ) : null}
              <Button
                variant="ghost"
                size="sm"
                className="min-h-9"
                aria-label={`${shown ? "Edit" : "Add"} ${label}`}
                onClick={() => {
                  setValue(shown ?? "");
                  setEditing(key);
                }}
              >
                {shown ? "Edit" : "Add"}
              </Button>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
