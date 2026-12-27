"use client";

import { useState } from "react";

import {
  SendLater,
  type EditorContext,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderContact } from "@/lib/api-client/client";
import { useFromAccount } from "@/lib/data/sending";
import { webLink, whatsAppLink } from "@/lib/founder/customers";
import { mailtoLink, mainAction, reachFor, type GmailState } from "@/lib/founder/outreach";

import { DidYouSend } from "./DidYouSend";
import { CONNECTIONS_HREF } from "./ReachTo";
import { SentCard } from "./SentCard";
import { SendConfirm } from "./SendConfirm";

const COPY_LABEL = {
  copy_open_contact: "Copy message and open their contact page",
  copy_open_page: "Copy message and open their page",
  copy: "Copy message",
} as const;

/** Under a founder's message: one main button for the best way to reach them, a few smaller
 * ones, and, once it went out, what happens next. */
export function ReachActions({
  contact,
  context,
  gmail,
}: {
  contact: FounderContact;
  context: EditorContext;
  gmail: GmailState;
}) {
  const reach = reachFor(contact);
  const { subject, body, draft, busy, address, note, setNote, failure } = context;
  const [confirming, setConfirming] = useState(false);
  const [later, setLater] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const ready = Boolean(subject.trim() && body.trim());
  const from = useFromAccount();
  const main = mainAction(reach, gmail, contact.email_status);

  if (draft.sentAt) return <SentCard contact={contact} sentAt={draft.sentAt} address={address} />;

  if (context.holding) {
    return (
      <Notice tone="neutral" boxed>
        Waiting a few seconds before it goes to {address}. Press Undo below to stop it.
      </Notice>
    );
  }

  async function copy(open: boolean) {
    setCopyError(null);
    const copying = navigator.clipboard
      ? navigator.clipboard.writeText(body)
      : Promise.reject(new Error("no clipboard"));
    if (open && reach.link) {
      const page = webLink(reach.link);
      if (page) window.open(page, "_blank", "noopener,noreferrer");
    }
    const saved = await context.saveText();
    try {
      await copying;
      if (saved) setCopied(true);
    } catch {
      setCopyError("Could not copy. Select the message and copy it yourself.");
    }
  }

  async function saveDraft() {
    setNote((await context.saveText()) ? "Draft saved." : null);
  }

  const secondary = (
    <div className="flex flex-wrap items-center gap-2">
      {address && gmail === "connected" && main === "send" ? (
        <>
          <Button
            variant="quiet"
            size="sm"
            disabled={busy || !ready}
            onClick={async () => {
              if (!(await context.saveText())) return;
              setNote((await context.toGmailDrafts()) ? "Saved to your Gmail drafts." : null);
            }}
          >
            Save to Gmail drafts
          </Button>
          {reach.actions.includes("send_later") && !draft.scheduledFor ? (
            <Button variant="quiet" size="sm" disabled={busy} onClick={() => setLater(!later)}>
              Send later
            </Button>
          ) : null}
        </>
      ) : null}
      {address && main !== "send" && ready ? (
        <Button
          variant="quiet"
          size="sm"
          href={mailtoLink(address, subject, body)}
          onClick={() => {
            void context.saveText();
            setCopied(true);
          }}
        >
          Open in my email app
        </Button>
      ) : null}
      {main === "copy_open_contact" || main === "copy_open_page" ? (
        <Button
          variant="quiet"
          size="sm"
          disabled={busy || !ready}
          onClick={() => void copy(false)}
        >
          Copy message
        </Button>
      ) : null}
      <Button variant="ghost" size="sm" disabled={busy} onClick={() => void saveDraft()}>
        Save draft
      </Button>
      <Button variant="ghost" size="sm" disabled={busy} onClick={() => void context.writeAgain()}>
        Write it again
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-md border border-line p-4">
        {main === "send" ? (
          confirming ? (
            <SendConfirm
              address={address ?? ""}
              from={from}
              trusted={reach.trusted}
              busy={busy}
              ready={ready}
              onCancel={() => setConfirming(false)}
              onSend={async () => {
                if (!(await context.saveText()) || !address) return;
                // The warning above the button is the second click for an unchecked address.
                if (context.send(address, !reach.trusted)) setConfirming(false);
              }}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button disabled={busy || !ready || !address} onClick={() => setConfirming(true)}>
                Send email
              </Button>
              <span className="text-sm text-ink-muted">You check it once more before it goes.</span>
            </div>
          )
        ) : null}

        {main === "connect_gmail" ? (
          <div className="space-y-2">
            <Button href={CONNECTIONS_HREF}>Connect Gmail to send</Button>
            <p className="text-sm text-ink-muted">
              Your draft is kept. Or send it yourself with Open in my email app.
            </p>
          </div>
        ) : null}

        {main === "fix_address" ? (
          <p className="text-sm text-ink">
            This address bounced, so Inroad will not send to it. Change it above, or find another.
          </p>
        ) : null}

        {main === "copy_open_contact" || main === "copy_open_page" || main === "copy" ? (
          <div className="space-y-2">
            <Button disabled={busy || !ready} onClick={() => void copy(main !== "copy")}>
              {COPY_LABEL[main]}
            </Button>
            <p className="text-sm text-ink-muted">
              {main === "copy"
                ? "We found no email or contact page for them. Add an address above to send from Gmail."
                : "No email yet, so this pastes into their own page. Add an address above to send from Gmail instead."}
            </p>
            {main === "copy" && contact.customer.phone ? (
              <p className="text-sm text-ink-muted">
                Phone:{" "}
                <a href={`tel:${contact.customer.phone}`} className="underline underline-offset-4">
                  {contact.customer.phone}
                </a>
                {whatsAppLink(contact.customer.phone) ? (
                  <>
                    {" · "}
                    <TextLink href={whatsAppLink(contact.customer.phone)!} external>
                      WhatsApp
                    </TextLink>
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
        ) : null}

        {secondary}

        {note ? (
          <p role="status" className="text-sm text-success">
            {note}
          </p>
        ) : null}
        {copied ? (
          <p role="status" className="text-sm text-success">
            Copied. Paste it where you send it.
          </p>
        ) : null}
        {copyError ? (
          <Notice tone="error" boxed>
            {copyError}
          </Notice>
        ) : null}
        {failure?.code === "email_not_trusted" && failure.canSendAnyway ? (
          <Button
            size="sm"
            variant="quiet"
            disabled={busy || !ready}
            onClick={async () => {
              if (!(await context.saveText()) || !address) return;
              context.send(address, true);
            }}
          >
            Send anyway
          </Button>
        ) : null}
        {failure?.code === "gmail_not_connected" ? (
          <Notice tone="neutral" boxed>
            Your draft is kept. <TextLink href={CONNECTIONS_HREF}>Connect Gmail</TextLink> and come
            back.
          </Notice>
        ) : null}
        {address && (later || draft.scheduledFor) ? (
          <SendLater
            scheduledFor={draft.scheduledFor}
            disabled={busy || !ready}
            onSchedule={async (when) => {
              if (!(await context.saveText())) return;
              if (await context.schedule(when)) {
                setLater(false);
                setNote(null);
              }
            }}
            onCancel={context.cancelSchedule}
          />
        ) : null}
      </div>

      <DidYouSend
        personId={contact.person_id}
        contacted={contact.status === "contacted"}
        asked={copied}
      />
    </div>
  );
}
