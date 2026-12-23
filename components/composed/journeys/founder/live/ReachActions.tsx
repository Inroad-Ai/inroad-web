"use client";

import { useState } from "react";

import {
  SendLater,
  type EditorContext,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderContact } from "@/lib/api-client/client";
import { reachFor, type ReachAction } from "@/lib/founder/outreach";
import { webLink } from "@/lib/founder/customers";

import { AddEmail } from "./AddEmail";
import { DidYouSend } from "./DidYouSend";

const COPY_LABEL: Record<"copy_open_contact" | "copy_open_page" | "copy", string> = {
  copy_open_contact: "Copy message and open contact page",
  copy_open_page: "Copy message and open the page",
  copy: "Copy message",
};

/** The buttons under a founder's message: they depend on how we can reach the customer. */
export function ReachActions({
  contact,
  goalId,
  context,
}: {
  contact: FounderContact;
  goalId: string;
  context: EditorContext;
}) {
  const reach = reachFor(contact);
  const { subject, body, draft, busy, address, note, setNote, failure } = context;
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const ready = Boolean(subject.trim() && body.trim());
  const sent = Boolean(draft.sentAt);

  async function copyAndOpen(action: Extract<ReachAction, `copy${string}`>) {
    setCopyError(null);
    const copying = navigator.clipboard
      ? navigator.clipboard.writeText(body)
      : Promise.reject(new Error("no clipboard"));
    if (action !== "copy" && reach.link) {
      const page = webLink(reach.link);
      if (page) window.open(page, "_blank", "noopener,noreferrer");
    }
    setSaving(true);
    const saved = await context.saveText();
    setSaving(false);
    try {
      await copying;
      if (saved) setCopied(true);
    } catch {
      setCopyError("Could not copy. Select the message and copy it yourself.");
    }
  }

  const copyAction = reach.actions.find((action): action is Extract<ReachAction, `copy${string}`> =>
    action.startsWith("copy"),
  );
  const phone = contact.customer.phone;

  return (
    <div className="space-y-4">
      {!contact.email ? <AddEmail goalId={goalId} personId={contact.person_id} /> : null}

      {reach.kind === "email" && !sent ? (
        <div className="space-y-3">
          <EmailStatusBadge status={contact.email_status} />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="quiet"
              size="sm"
              disabled={busy}
              onClick={async () => setNote((await context.saveText()) ? "Draft saved." : null)}
            >
              Save draft
            </Button>
            <Button
              variant="quiet"
              size="sm"
              disabled={busy}
              onClick={async () => {
                if (!(await context.saveText())) return;
                setNote((await context.toGmailDrafts()) ? "Saved to your Gmail drafts." : null);
              }}
            >
              Save to Gmail drafts
            </Button>
            {confirming ? (
              <>
                <Button
                  size="sm"
                  disabled={busy || !address || !ready}
                  onClick={async () => {
                    setConfirming(false);
                    if (!(await context.saveText())) return;
                    setNote((await context.send()) ? "Sent." : null);
                  }}
                >
                  Yes, send it
                </Button>
                <Button variant="quiet" size="sm" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button size="sm" disabled={busy || !address} onClick={() => setConfirming(true)}>
                Send
              </Button>
            )}
            <Button
              variant="quiet"
              size="sm"
              disabled={busy}
              onClick={() => void context.writeAgain()}
            >
              Write it again
            </Button>
            {note ? (
              <span role="status" className="text-sm text-success">
                {note}
              </span>
            ) : null}
          </div>
          {confirming ? (
            <p className="text-sm text-ink-muted">
              This sends from your own Gmail to {address}. It cannot be unsent.
              {reach.trusted ? "" : " We could not confirm this address, so it may bounce."}
            </p>
          ) : null}
          {failure?.code === "email_not_trusted" ? (
            <Notice tone="neutral" boxed>
              <span className="block break-all">{address}</span>
              <EmailStatusBadge status={contact.email_status} />
              {failure.canSendAnyway ? (
                <Button
                  className="mt-2"
                  size="sm"
                  variant="quiet"
                  disabled={busy || !ready}
                  onClick={async () => {
                    if (!(await context.saveText())) return;
                    setNote((await context.send(true)) ? "Sent." : null);
                  }}
                >
                  Send anyway
                </Button>
              ) : null}
            </Notice>
          ) : null}
          {failure?.code === "gmail_not_connected" ? (
            <Notice tone="neutral" boxed>
              Your draft is kept.{" "}
              <TextLink href="/integrations">Connect Gmail on the Integrations page</TextLink> and
              come back.
            </Notice>
          ) : null}
          {reach.actions.includes("send_later") && address ? (
            <SendLater
              scheduledFor={draft.scheduledFor}
              disabled={busy || !ready}
              onSchedule={async (when) => {
                if (!(await context.saveText())) return;
                if (await context.schedule(when)) setNote(null);
              }}
              onCancel={context.cancelSchedule}
            />
          ) : null}
        </div>
      ) : null}

      {reach.kind !== "email" && copyAction ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              loading={saving}
              disabled={busy || !ready}
              onClick={() => void copyAndOpen(copyAction)}
            >
              {COPY_LABEL[copyAction]}
            </Button>
            <Button
              variant="quiet"
              size="sm"
              disabled={busy}
              onClick={() => void context.writeAgain()}
            >
              Write it again
            </Button>
            {copied ? (
              <span role="status" className="text-sm text-success">
                Copied.
              </span>
            ) : null}
          </div>
          {reach.kind === "copy" && phone ? (
            <p className="text-sm text-ink-muted">
              Phone:{" "}
              <a href={`tel:${phone}`} className="underline underline-offset-4">
                {phone}
              </a>
            </p>
          ) : null}
          {copyError ? (
            <Notice tone="error" boxed>
              {copyError}
            </Notice>
          ) : null}
        </div>
      ) : null}

      <DidYouSend
        personId={contact.person_id}
        contacted={contact.status === "contacted"}
        asked={copied}
      />
    </div>
  );
}
