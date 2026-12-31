"use client";

import type { ReactNode } from "react";

import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { SORTS } from "@/lib/data/meet-list";
import type { MeetFilters, MeetSort } from "@/lib/data/meet-people-view";

export interface FilterChoices {
  filters: MeetFilters;
  onChange: (filters: MeetFilters) => void;
  places: string[];
  industries: string[];
  reasons: { id: string; label: string }[];
}

/** Place, industry, reason and order. `labelled` puts a name above each, for the sheet on a phone. */
export function MeetFilterSelects({
  filters,
  onChange,
  places,
  industries,
  reasons,
  labelled = false,
}: FilterChoices & { labelled?: boolean }) {
  const set = (patch: Partial<MeetFilters>) => onChange({ ...filters, ...patch });
  const row = (key: string, label: string, select: (id?: string) => ReactNode) =>
    labelled ? (
      <Field key={key} label={label} htmlFor={`people-${key}`}>
        {select(`people-${key}`)}
      </Field>
    ) : (
      select()
    );
  const size = labelled ? "w-full" : "min-w-0 max-w-full";

  return (
    <>
      {places.length
        ? row("place", "Place", (id) => (
            <Select
              id={id}
              aria-label="Place"
              className={size}
              value={filters.place}
              onChange={(e) => set({ place: e.target.value })}
            >
              <option value="">Anywhere</option>
              {places.map((place) => (
                <option key={place} value={place}>
                  {place}
                </option>
              ))}
            </Select>
          ))
        : null}
      {industries.length
        ? row("industry", "Industry", (id) => (
            <Select
              id={id}
              aria-label="Industry"
              className={size}
              value={filters.industry}
              onChange={(e) => set({ industry: e.target.value })}
            >
              <option value="">Any industry</option>
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </Select>
          ))
        : null}
      {reasons.length
        ? row("reason", "Reason", (id) => (
            <Select
              id={id}
              aria-label="Reason"
              className={size}
              value={filters.reason}
              onChange={(e) => set({ reason: e.target.value })}
            >
              <option value="">Any reason</option>
              {reasons.map((reason) => (
                <option key={reason.id} value={reason.id}>
                  {reason.label}
                </option>
              ))}
            </Select>
          ))
        : null}
      {row("sort", "Order", (id) => (
        <Select
          id={id}
          aria-label="Order"
          className={size}
          value={filters.sort}
          onChange={(e) => set({ sort: e.target.value as MeetSort })}
        >
          {SORTS.map((sort) => (
            <option key={sort.id} value={sort.id}>
              {sort.label}
            </option>
          ))}
        </Select>
      ))}
    </>
  );
}
