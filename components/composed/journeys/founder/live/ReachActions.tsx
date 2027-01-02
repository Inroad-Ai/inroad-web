"use client";

import { useState } from "react";

import {
  SendLater,
  type EditorContext,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Menu } from "@/components/ui/Menu";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderContact } from "@/lib/api-client/client";
import { useFromAccount } from "@/lib/data/sending";
import { webLink, whatsAppLink } from "@/lib/founder/customers";
import { tomorrowAtNine } from "@/lib/founder/emails";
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

/** A phone gives the main button its own line, and the smaller ones share the next. */
const MAIN = "max-sm:w-full";

/** The foot of a founder's email: one main button for the best way to reach them, a few
 * smaller ones, and, once it went out, what happens next. */
export function ReachActions({
  contact,
  context,
  gmail,
  editing,
  onEdit,
  onNext,
}: {
  contact: FounderContact;
  context: EditorContext;
  gmail: GmailState;
  editing: boolean;
  onEdit: () => void;
  /** Set where there is another email to read after this one. */
  onNext?: () => void;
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

  if (draft.sentAt) {
    return (
      <div className="space-y-3">
        <SentCard contact={contact} sentAt={draft.sentAt} address={address} />
        {onNext ? <Button onClick={onNext}>Read the next email</Button> : null}
      </div>
    );
  }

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

  async function schedule(when: Date) {
    if (!(await context.saveText())) return;
    if (await context.schedule(when)) {
      setLater(false);
      setNote(null);
    }
  }

  const canSchedule =
    main === "send" && reach.actions.includes("send_later") && !draft.scheduledFor;
  const menu = [
    ...(address && main === "send"
      ? [
          {
            key: "gmail",
            label: "Save to Gmail drafts",
            disabled: !ready,
            onSelect: async () => {
              if (!(await context.saveText())) return;
              setNote((await context.toGmailDrafts()) ? "Saved to your Gmail drafts." : null);
            },
          },
        ]
      : []),
    ...(canSchedule
      ? [{ key: "later", label: "Send at another time", onSelect: () => setLater(true) }]
      : []),
    {
      key: "save",
      label: "Save draft",
      onSelect: async () => setNote((await context.saveText()) ? "Draft saved." : null),
    },
    { key: "again", label: "Write it again", onSelect: () => void context.writeAgain() },
  ];

  return (
    <div className="space-y-3">
      {main === "send" && confirming ? (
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
      ) : null}
      {main === "fix_address" ? (
        <p className="text-sm text-ink">
          This address bounced, so Introlee will not send to it. Change it above, or find another.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {main === "send" && !confirming ? (
          <Button
            className={MAIN}
            icon={<Ic n="send" />}
            disabled={busy || !ready || !address}
            onClick={() => setConfirming(true)}
          >
            Send email
          </Button>
        ) : null}
        {canSchedule ? (
          <Button
            variant="quiet"
            className="border-solid"
            icon={<Ic n="clock" />}
            disabled={busy || !ready || !address}
            onClick={() => void schedule(tomorrowAtNine(new Date()))}
          >
            Send tomorrow 09:00
          </Button>
        ) : null}
        {main === "connect_gmail" ? (
          <Button className={MAIN} href={CONNECTIONS_HREF}>
            Connect Gmail to send
          </Button>
        ) : null}
        {main === "copy_open_contact" || main === "copy_open_page" || main === "copy" ? (
          <Button
            className={MAIN}
            disabled={busy || !ready}
            onClick={() => void copy(main !== "copy")}
          >
            {COPY_LABEL[main]}
          </Button>
        ) : null}
        {main === "copy" ? null : (
          <Button
            variant="quiet"
            className="border-solid"
            icon={<Ic n="copy" />}
            disabled={busy || !ready}
            onClick={() => void copy(false)}
          >
            Copy
          </Button>
        )}
        {address && main !== "send" && ready ? (
          <Button
            variant="quiet"
            className="border-solid"
            href={mailtoLink(address, subject, body)}
            onClick={() => {
              void context.saveText();
              setCopied(true);
            }}
          >
            Open in my email app
          </Button>
        ) : null}
        <span className="flex-1 max-sm:hidden" />
        <Button variant="ghost" icon={<Ic n="pen" />} onClick={onEdit}>
          {editing ? "Done" : "Edit"}
        </Button>
        <Menu
          label="More for this email"
          trigger="More"
          disabled={busy}
          triggerClassName="inline-flex h-10 touch:h-11 items-center rounded-sm border border-solid border-line-strong bg-surface px-3 text-sm text-ink disabled:opacity-50"
          items={menu}
        />
      </div>

      {main === "connect_gmail" ? (
        <p className="text-sm text-ink-muted">
          Your draft is kept. Or send it yourself with Open in my email app.
        </p>
      ) : null}
      {main === "copy_open_contact" || main === "copy_open_page" || main === "copy" ? (
        <p className="text-sm text-ink-muted">
          {main === "copy"
            ? "We found no email or contact page for them. Add an address above to send from Gmail."
            : "No email yet, so this pastes into their own page. Add an address above to send from Gmail instead."}
        </p>
      ) : null}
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
          className="border-solid"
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
          onSchedule={(when) => void schedule(when)}
          onCancel={context.cancelSchedule}
        />
      ) : null}

      <DidYouSend
        personId={contact.person_id}
        contacted={contact.status === "contacted"}
        asked={copied}
      />
    </div>
  );
}
