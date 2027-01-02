import { TextLink } from "@/components/ui/TextLink";
import { gmailThreadLink } from "@/lib/founder/outreach";
import { ago } from "@/lib/workspace/dates";
import type { Thread } from "@/lib/workspace/messages-machine";

import { StatusTag } from "./StatusTag";

/** What already went out to this person, and where their reply is. */
export function SentMails({ thread }: { thread: Thread }) {
  return (
    <section className="grid content-start gap-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-ink-muted">{thread.personRole}</p>
        <StatusTag status={thread.status} />
      </div>
      {thread.asSent.map((mail, index) => (
        <article key={index} className="rounded-card border border-line p-4">
          <p className="text-xs text-ink-muted">You · {ago(mail.daysAgo)}</p>
          <p className="mt-1 font-sans-semibold text-ink">{mail.subject}</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-ink">{mail.body}</p>
        </article>
      ))}
      {thread.sendError ? <p className="text-danger">{thread.sendError}</p> : null}
      {thread.scheduledFor ? (
        <p className="text-ink-muted">Goes out {new Date(thread.scheduledFor).toLocaleString()}</p>
      ) : null}
      {thread.status === "Replied" ? (
        <p className="text-ink">
          They replied. Introlee does not show their reply here.{" "}
          {thread.gmailThreadId ? (
            <TextLink href={gmailThreadLink(thread.gmailThreadId)} external>
              Open their reply in Gmail
            </TextLink>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}
