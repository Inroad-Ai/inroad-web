"use client";

import { useEffect, useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { splitFullName } from "@/lib/onboarding/confirm";

const joinName = (first: string, last: string) => `${first.trim()} ${last.trim()}`.trim();

/** The person's initials, name and one line about them. The name opens for editing,
 * and stays open while the last name is missing, since setup needs both. */
export function NameHeader({
  name,
  headline,
  onName,
}: {
  name: string | null;
  headline: string;
  onName: (name: string | null) => void;
}) {
  const [first, setFirst] = useState(() => splitFullName(name)[0]);
  const [last, setLast] = useState(() => splitFullName(name)[1]);
  const [editing, setEditing] = useState(false);

  // Pick up a name that arrives later, such as from the lookup or a pasted link.
  useEffect(() => {
    if (joinName(first, last) !== (name ?? "")) {
      const [f, l] = splitFullName(name);
      setFirst(f);
      setLast(l);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  function set(nextFirst: string, nextLast: string) {
    setFirst(nextFirst);
    setLast(nextLast);
    onName(joinName(nextFirst, nextLast) || null);
  }

  const full = joinName(first, last);
  const open = editing || !first.trim() || !last.trim();

  return (
    <div>
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="rounded-full ring-2 ring-accent ring-offset-2 ring-offset-surface">
          <Avatar name={full || "?"} size="lg" />
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-1 text-lg font-sans-bold text-ink">
            <span className="min-w-0 break-words">{full || "Your name"}</span>
            {!open ? (
              <Button
                variant="ghost"
                size="sm"
                className="min-h-9 text-accent-hover"
                aria-label="Edit your name"
                onClick={() => setEditing(true)}
              >
                Edit
              </Button>
            ) : null}
          </p>
          {headline ? <p className="text-sm text-ink-muted">{headline}</p> : null}
        </div>
      </div>
      {open ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="first-name">
            <Input
              id="first-name"
              autoComplete="given-name"
              className="max-sm:text-base"
              value={first}
              onChange={(event) => set(event.target.value, last)}
            />
          </Field>
          <Field
            label="Last name"
            htmlFor="last-name"
            error={first.trim() && !last.trim() ? "Add your last name to continue." : null}
          >
            <Input
              id="last-name"
              autoComplete="family-name"
              className="max-sm:text-base"
              value={last}
              onChange={(event) => set(first, event.target.value)}
            />
          </Field>
          {editing && first.trim() && last.trim() ? (
            <Button
              variant="quiet"
              size="md"
              className="justify-self-start"
              onClick={() => setEditing(false)}
            >
              Done
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
