"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Drawer } from "@/components/ui/Drawer";
import { leadEmailGroup, type CompanyFilters, type CompanyLead } from "@/lib/founder/companies";
import { EMAIL_GROUPS } from "@/lib/founder/emails";
import { failsACheck, FIT_LABEL, FIT_RATINGS, ratingOf } from "@/lib/founder/fit";
import { SIZE_BANDS, SIZE_LABEL, sizeBand } from "@/lib/founder/size";

/** One tick with how many companies it holds. */
function Tick({
  label,
  checked,
  count,
  total,
  onChange,
}: {
  label: string;
  checked: boolean;
  count: number;
  total: number;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="flex min-h-9 items-center gap-3 text-sm text-ink touch:min-h-11">
      <Checkbox checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="flex-1">{label}</span>
      <svg
        aria-hidden
        viewBox="0 0 100 8"
        preserveAspectRatio="none"
        className="h-1 w-20 rounded-full bg-accent-subtle"
      >
        <rect width={total ? (count / total) * 100 : 0} height="8" className="fill-accent" />
      </svg>
      <span className="w-6 text-right text-ink-muted">{count}</span>
    </label>
  );
}

/** Keeps the unticked ones. */
const ticked = <T,>(hidden: T[], id: T, on: boolean): T[] =>
  on ? hidden.filter((each) => each !== id) : [...hidden, id];

/** Take a tick away to see the list get shorter. */
export function ShowOnly({
  leads,
  filters,
  shown,
  onChange,
  onClose,
  onClear,
  children,
}: {
  leads: CompanyLead[];
  filters: CompanyFilters;
  /** How many stay with these ticks and the other filters. */
  shown: number;
  onChange: (next: CompanyFilters) => void;
  onClose: () => void;
  onClear: () => void;
  /** The other filters, which only a phone has in here. */
  children: ReactNode;
}) {
  const { hidden, hiddenFit, hiddenSize, noFails } = filters;
  const bands = leads.map((lead) => sizeBand(lead.customer.staff));
  const sized = bands.some((band) => band !== "unknown");
  const clean = leads.filter((lead) => !failsACheck(lead.customer)).length;
  return (
    <Drawer open onClose={onClose} label="Filters" side="right">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-base font-sans-semibold text-ink">
            <span className="max-lg:hidden">Show only</span>
            <span className="lg:hidden">Filters</span>
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          <div className="mb-6 grid gap-4 lg:hidden">{children}</div>
          <fieldset className="mb-4 grid gap-1">
            <legend className="mb-2 text-sm font-sans-semibold text-ink">Match</legend>
            {FIT_RATINGS.map((rating) => (
              <Tick
                key={rating}
                label={FIT_LABEL[rating]}
                checked={!hiddenFit.includes(rating)}
                count={leads.filter((lead) => ratingOf(lead.customer) === rating).length}
                total={leads.length}
                onChange={(on) =>
                  onChange({ ...filters, hiddenFit: ticked(hiddenFit, rating, on) })
                }
              />
            ))}
          </fieldset>
          <fieldset className="mb-4 grid gap-1">
            <legend className="mb-2 text-sm font-sans-semibold text-ink">Your rules</legend>
            <Tick
              label="Only ones that break none"
              checked={noFails}
              count={clean}
              total={leads.length}
              onChange={(on) => onChange({ ...filters, noFails: on })}
            />
          </fieldset>
          <fieldset className="grid gap-1">
            <legend className="mb-2 text-sm font-sans-semibold text-ink">Email</legend>
            {EMAIL_GROUPS.map((group) => (
              <Tick
                key={group.id}
                label={group.label}
                checked={!hidden.includes(group.id)}
                count={leads.filter((lead) => leadEmailGroup(lead) === group.id).length}
                total={leads.length}
                onChange={(on) => onChange({ ...filters, hidden: ticked(hidden, group.id, on) })}
              />
            ))}
          </fieldset>
          {sized ? (
            <fieldset className="mt-4 grid gap-1">
              <legend className="mb-2 text-sm font-sans-semibold text-ink">Company size</legend>
              {SIZE_BANDS.map((band) => (
                <Tick
                  key={band}
                  label={SIZE_LABEL[band]}
                  checked={!hiddenSize.includes(band)}
                  count={bands.filter((each) => each === band).length}
                  total={leads.length}
                  onChange={(on) =>
                    onChange({ ...filters, hiddenSize: ticked(hiddenSize, band, on) })
                  }
                />
              ))}
              <p className="text-sm text-ink-muted">Sizes are estimates made during the search.</p>
            </fieldset>
          ) : (
            <p className="mt-4 text-sm text-ink-muted">
              Company size is unknown for these companies, so you cannot filter by it.
            </p>
          )}
          <p role="status" className="mt-3 rounded-md bg-surface-raised p-3 text-sm text-ink-muted">
            {shown} of {leads.length} stay.
          </p>
        </div>
        <div className="flex gap-2 border-t border-line px-5 py-4">
          <Button size="sm" className="max-sm:flex-1" onClick={onClose}>
            Show {shown} {shown === 1 ? "company" : "companies"}
          </Button>
          <Button variant="ghost" size="sm" onClick={onClear}>
            Show all
          </Button>
        </div>
      </div>
    </Drawer>
  );
}
