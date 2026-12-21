"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Screen, EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { usePeople } from "@/lib/data/people";
import { useMessages } from "@/lib/workspace/messages";
import { isLive } from "@/lib/workspace/messages-machine";

import { LivePersonEditor } from "./LivePersonEditor";

function WriteBody() {
  const params = useSearchParams();
  const router = useRouter();
  const m = useMessages();
  const personId = params.get("person");
  const livePeople = usePeople();

  if (personId) return <LivePersonEditor key={personId} personId={personId} />;

  const options = (livePeople.status === "ready" ? livePeople.data : []).filter((p) => {
    const t = m.byPerson(p.id);
    return !t || isLive(t);
  });

  if (options.length === 0) {
    return (
      <EmptyBlock
        title="Nobody to write to yet"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      >
        Find someone worth writing to first.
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
          onChange={(e) =>
            e.target.value && router.replace(`/messages/new?person=${e.target.value}`)
          }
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
      {m.threads.length > 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          Or continue a thread from{" "}
          <Link href="/messages" className="underline underline-offset-4">
            Messages
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}

export function WritePage() {
  return (
    <Screen>
      <PageTitle
        title="Write"
        sub="Drafts are yours to change. Nothing sends without your approval."
      />
      <WriteBody />
    </Screen>
  );
}
