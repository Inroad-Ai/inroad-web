"use client";

import { useState } from "react";

import {
  LiveDraftEditor,
  type Recipient,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import { FounderLetter } from "@/components/composed/journeys/founder/emails/FounderLetter";
import { Button } from "@/components/ui/Button";
import { fetchOutreachDrafts, type FounderContact } from "@/lib/api-client/client";
import { CONTACTS_KEY } from "@/lib/data/founder-outreach";
import { useLive } from "@/lib/data/use-live";
import { nextFollowUp, type GmailState } from "@/lib/founder/outreach";

import { ReachActions } from "./ReachActions";

/** After the first email went out: the next follow-up, written on request and sent in the same
 * Gmail conversation. Nothing is written until the founder asks. */
export function FollowUps({
  contact,
  recipient,
  gmail,
}: {
  contact: FounderContact;
  recipient: Recipient;
  gmail: GmailState;
}) {
  const personId = contact.person_id;
  // Keyed under the contacts list, so a send or a save reloads this too.
  const drafts = useLive(
    (token, signal) => fetchOutreachDrafts(personId, token, signal),
    `${CONTACTS_KEY}:drafts:${personId}`,
  );
  const [open, setOpen] = useState(false);
  if (drafts.status !== "ready") return null;
  const emails = drafts.data
    .filter((d) => d.channel === "email")
    .map((d) => ({ sequence: d.sequence_index ?? 0, sent: Boolean(d.sent_at) }));
  const next = nextFollowUp(emails);
  if (next === null) return null;
  const started = emails.some((e) => e.sequence === next);

  return (
    <section aria-label="Follow-up" className="space-y-3 border-t border-line pt-5">
      <h3 className="font-display text-lg text-ink">Follow-up {next}</h3>
      {started || open ? (
        <LiveDraftEditor
          key={next}
          personId={personId}
          sequence={next}
          compact
          recipient={recipient}
          autoWrite={open}
          to={<p className="text-sm text-ink-muted">Goes in the same Gmail conversation.</p>}
          writeHint="It follows up on what you sent."
          renderLetter={(context) => (
            <FounderLetter
              context={context}
              head={<p className="text-sm text-ink-muted">Goes in the same Gmail conversation.</p>}
              footer={({ editing, toggle }) => (
                <ReachActions
                  contact={contact}
                  context={context}
                  gmail={gmail}
                  editing={editing}
                  onEdit={toggle}
                />
              )}
            />
          )}
        />
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-ink-muted">
            No answer yet? A short follow-up a few days later often gets one. It goes in the same
            Gmail conversation.
          </p>
          <Button variant="quiet" size="sm" onClick={() => setOpen(true)}>
            Write a follow-up
          </Button>
        </div>
      )}
    </section>
  );
}
