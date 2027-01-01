import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { FounderContact } from "@/lib/api-client/client";
import { gmailThreadLink } from "@/lib/founder/outreach";

function when(iso: string): string {
  return new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

/** After the email went out: when and where, the Gmail conversation, and what IntroLee does next. */
export function SentCard({
  contact,
  sentAt,
  address,
}: {
  contact: FounderContact;
  sentAt: string;
  address: string | undefined;
}) {
  const replied = contact.status === "replied";
  const thread = contact.gmail_thread_id;
  return (
    <section aria-label="Sent" className="space-y-3 rounded-md border border-line p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={replied ? "teal" : "success"} dot>
          {replied ? "Replied" : "Sent"}
        </Badge>
        <span className="text-sm text-ink">
          Sent from your Gmail{address ? ` to ${address}` : ""} on {when(sentAt)}.
        </span>
      </div>
      <p className="text-sm text-ink-muted">
        {replied
          ? "They answered. Paste their words here and get your reply ready."
          : "IntroLee checks your Gmail every 30 minutes. When they answer, this turns Replied and follow-ups stop. A bounce is noticed the same way."}
      </p>
      <Button
        href={`/messages/${contact.person_id}/reply`}
        variant={replied ? "primary" : "quiet"}
        size="sm"
        className="mr-2"
      >
        {replied ? "Write my answer" : "They answered? Write my reply"}
      </Button>
      {thread ? (
        <Button
          href={gmailThreadLink(thread)}
          variant="quiet"
          size="sm"
          target="_blank"
          rel="noopener noreferrer"
        >
          {replied ? "Open their reply in Gmail" : "Open in Gmail"}
        </Button>
      ) : null}
    </section>
  );
}
