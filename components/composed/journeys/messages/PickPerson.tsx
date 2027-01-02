"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { usePeople } from "@/lib/data/people";
import { useMessages } from "@/lib/workspace/messages";
import { isLive } from "@/lib/workspace/messages-machine";

/** Shown when no draft is waiting: choose who to write to, or go find someone. */
export function PickPerson() {
  const router = useRouter();
  const day = useSearchParams().get("day");
  const m = useMessages();
  const people = usePeople();
  const options = (people.status === "ready" ? people.data : []).filter((p) => {
    const thread = m.byPerson(p.id);
    return !thread || isLive(thread);
  });

  if (options.length === 0) {
    return (
      <EmptyBlock
        title="Nothing is waiting for you"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      >
        Drafts appear here when Introlee writes them for you.
      </EmptyBlock>
    );
  }

  return (
    <div className="max-w-md">
      <Field label="Who is this for?" htmlFor="msg-person">
        <Select
          id="msg-person"
          className="w-full"
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return;
            const query = new URLSearchParams({ person: e.target.value });
            if (day) query.set("day", day);
            router.push(`/messages/new?${query}`);
          }}
        >
          <option value="" disabled>
            Choose a person
          </option>
          {options.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}, {p.headline}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}
