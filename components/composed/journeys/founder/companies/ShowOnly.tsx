"use client";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Drawer } from "@/components/ui/Drawer";
import { leadEmailGroup, type CompanyLead } from "@/lib/founder/companies";
import { EMAIL_GROUPS, type EmailGroup } from "@/lib/founder/emails";

import { SoonTag } from "../SoonTag";

/** Take a tick away to see the list get shorter. */
export function ShowOnly({
  leads,
  hidden,
  shown,
  onChange,
  onClose,
}: {
  leads: CompanyLead[];
  hidden: EmailGroup[];
  /** How many stay with these ticks and the other filters. */
  shown: number;
  onChange: (hidden: EmailGroup[]) => void;
  onClose: () => void;
}) {
  const toggle = (id: EmailGroup, on: boolean) =>
    onChange(on ? hidden.filter((each) => each !== id) : [...hidden, id]);
  return (
    <Drawer open onClose={onClose} label="Show only" side="right">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-base font-sans-semibold text-ink">Show only</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="mb-4 flex items-center gap-2 text-sm text-ink-muted">
            Fit, size and your checks
            <SoonTag />
          </p>
          <fieldset className="grid gap-1">
            <legend className="mb-2 text-sm font-sans-semibold text-ink">Email</legend>
            {EMAIL_GROUPS.map((group) => {
              const count = leads.filter((lead) => leadEmailGroup(lead) === group.id).length;
              return (
                <label key={group.id} className="flex min-h-9 items-center gap-3 text-sm text-ink">
                  <Checkbox
                    checked={!hidden.includes(group.id)}
                    onChange={(event) => toggle(group.id, event.target.checked)}
                  />
                  <span className="flex-1">{group.label}</span>
                  <svg
                    aria-hidden
                    viewBox="0 0 100 8"
                    preserveAspectRatio="none"
                    className="h-1 w-20 rounded-full bg-accent-subtle"
                  >
                    <rect
                      width={leads.length ? (count / leads.length) * 100 : 0}
                      height="8"
                      className="fill-accent"
                    />
                  </svg>
                  <span className="w-6 text-right text-ink-muted">{count}</span>
                </label>
              );
            })}
          </fieldset>
          <p role="status" className="mt-3 rounded-md bg-surface-raised p-3 text-sm text-ink-muted">
            {shown} of {leads.length} stay.
          </p>
        </div>
        <div className="flex gap-2 border-t border-line px-5 py-4">
          <Button size="sm" onClick={onClose}>
            Show {shown} {shown === 1 ? "company" : "companies"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onChange([])}>
            Show all
          </Button>
        </div>
      </div>
    </Drawer>
  );
}
