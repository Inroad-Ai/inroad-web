"use client";

import Link from "next/link";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { ago } from "@/lib/workspace/dates";
import { personById } from "@/lib/workspace/fixtures";
import { useMessages } from "@/lib/workspace/messages";
import { useLater } from "@/lib/workspace/people-state";
import { useRequests } from "@/lib/workspace/requests";

const FRESH_DAYS = 14;

function KeepBody() {
  const { threads, email } = useMessages();
  const { requests } = useRequests();
  const [later, setLater] = useLater();

  // Anyone you have talked to: a reply, or an accepted introduction.
  const talked = new Map<string, number>();
  threads
    .filter((t) => t.status === "Replied")
    .forEach((t) => talked.set(t.personId, Math.min(...t.events.map((e) => e.daysAgo))));
  requests
    .filter((r) => r.fromEmail === email && r.state === "Accepted" && r.toPersonId)
    .forEach((r) => talked.set(r.toPersonId as string, r.sentDaysAgo));

  const rows = [...talked.entries()]
    .map(([id, last]) => {
      const person = personById(id);
      const reason = person?.talksAbout
        .filter((t) => t.daysAgo <= FRESH_DAYS)
        .sort((a, b) => a.daysAgo - b.daysAgo)[0];
      return person && reason ? { person, last, reason } : null;
    })
    .filter((r): r is NonNullable<typeof r> => r !== null && !later.includes(r.person.id));

  if (rows.length === 0) {
    return (
      <EmptyBlock
        title="No one needs a nudge"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      >
        We only list someone when there is a real new reason to write, such as something they
        published in the last two weeks.
      </EmptyBlock>
    );
  }

  return (
    <ul className="divide-y divide-line rounded-md border border-line">
      {rows.map(({ person, last, reason }) => (
        <li key={person.id} className="flex flex-wrap items-start gap-3 px-4 py-4">
          <Avatar name={person.name} />
          <div className="min-w-0 flex-1 text-sm">
            <Link
              href={`/contacts/${person.id}`}
              className="font-sans-semibold text-ink hover:underline"
            >
              {person.name}
            </Link>
            <p className="text-ink-muted">Last talked {ago(last)}</p>
            <p className="mt-1 text-ink">
              <span className="text-ink-muted">Reason now: </span>
              {reason.text} <span className="text-ink-faint">{ago(reason.daysAgo)}</span>{" "}
              <Provenance kind={reason.source} />
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="xs"
              href={
                threads.some((t) => t.personId === person.id)
                  ? `/messages/${person.id}`
                  : `/messages/new?person=${person.id}`
              }
            >
              Write
            </Button>
            <Button size="xs" variant="quiet" onClick={() => setLater([...later, person.id])}>
              Later
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function KeepInTouchPage() {
  return (
    <Screen what="keep in touch">
      <PageTitle
        title="Keep in touch"
        sub="People you have talked to who have something new to talk about."
      />
      <KeepBody />
    </Screen>
  );
}
