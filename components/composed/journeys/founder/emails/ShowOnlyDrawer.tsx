"use client";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Drawer } from "@/components/ui/Drawer";
import type { FounderContact } from "@/lib/api-client/client";
import { EMAIL_GROUPS, emailGroup, type EmailGroup } from "@/lib/founder/emails";

/** Take a tick away to see the list get shorter. */
export function ShowOnlyDrawer({
  contacts,
  hidden,
  shown,
  onChange,
  onClose,
}: {
  contacts: FounderContact[];
  hidden: EmailGroup[];
  /** How many stay with these ticks. */
  shown: number;
  onChange: (hidden: EmailGroup[]) => void;
  onClose: () => void;
}) {
  return (
    <Drawer open onClose={onClose} label="Show only" side="right">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-base font-sans-semibold text-ink">Show only</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <fieldset className="grid flex-1 content-start gap-1 overflow-y-auto px-5 py-4">
          <legend className="mb-2 text-sm font-sans-semibold text-ink">Email</legend>
          {EMAIL_GROUPS.map((group) => (
            <label key={group.id} className="flex min-h-9 items-center gap-3 text-sm text-ink">
              <Checkbox
                checked={!hidden.includes(group.id)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? hidden.filter((id) => id !== group.id)
                      : [...hidden, group.id],
                  )
                }
              />
              <span className="flex-1">{group.label}</span>
              <span className="text-ink-muted">
                {contacts.filter((c) => emailGroup(c) === group.id).length}
              </span>
            </label>
          ))}
          <p role="status" className="mt-3 rounded-md bg-surface-raised p-3 text-sm text-ink-muted">
            {shown} of {contacts.length} stay.
          </p>
        </fieldset>
        <div className="flex gap-2 border-t border-line px-5 py-4">
          <Button size="sm" onClick={onClose}>
            Show {shown}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onChange([])}>
            Show all
          </Button>
        </div>
      </div>
    </Drawer>
  );
}
