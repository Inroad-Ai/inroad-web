"use client";

import { useFromAccount } from "@/lib/data/sending";
import { useState } from "react";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderContact } from "@/lib/api-client/client";
import { findContactEmail, saveContactEmail } from "@/lib/data/founder-outreach";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import type { GmailState } from "@/lib/founder/outreach";

export const CONNECTIONS_HREF = "/settings#connections";

/** Who the message goes to, the address, and whether IntroLee can send it: the first thing the
 * founder sees, so a missing address or a missing Gmail is never found out at the Send button. */
export function ReachTo({
  contact,
  goalId,
  gmail,
  bare = false,
}: {
  contact: FounderContact;
  goalId: string;
  gmail: GmailState;
  /** Inside the letter, which has its own frame. */
  bare?: boolean;
}) {
  const from = useFromAccount();
  const [editing, setEditing] = useState(false);
  const company = contact.customer.name;
  const who = contact.named_buyer
    ? [contact.title, company].filter(Boolean).join(", ")
    : "No buyer was named, so it goes to the company.";

  return (
    <section
      aria-label="Who it goes to"
      className={`space-y-2 text-sm ${bare ? "" : "rounded-card border border-line bg-surface px-5 py-4"}`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="w-16 text-ink-muted">To</span>
        <b className="text-ink">{contact.named_buyer ? contact.name : company}</b>
        <span className="text-ink-muted">{who}</span>
        <span className="flex-1" />
        {contact.email ? (
          <EmailStatusBadge
            status={contact.email_status}
            hint={
              contact.email_status === "unverified"
                ? "Nobody confirmed this address, so it may bounce."
                : undefined
            }
          />
        ) : null}
      </div>

      {contact.email && !editing ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="w-16 shrink-0 max-sm:hidden" />
          <span className="min-w-0 break-all text-ink-muted">{contact.email}</span>
          <button
            type="button"
            className="min-h-6 touch:min-h-11 text-ink-muted underline underline-offset-4 hover:text-ink"
            onClick={() => setEditing(true)}
          >
            Change
          </button>
        </div>
      ) : (
        <AddressFinder
          contact={contact}
          goalId={goalId}
          onDone={() => setEditing(false)}
          onCancel={contact.email ? () => setEditing(false) : undefined}
        />
      )}

      {gmail === "missing" && contact.email ? (
        <Notice tone="neutral" boxed>
          Connect Gmail to send from IntroLee. It sends from your own address, when you press Send
          or under automatic sending if you turn that on.{" "}
          <TextLink href={CONNECTIONS_HREF}>Connect Gmail</TextLink>
        </Notice>
      ) : gmail === "connected" && contact.email ? (
        <p className="break-all text-xs text-ink-muted">Sends {from}.</p>
      ) : null}
    </section>
  );
}

/** No address yet, or the founder wants another: look it up with their own email finders, or
 * type one they know. */
function AddressFinder({
  contact,
  goalId,
  onDone,
  onCancel,
}: {
  contact: FounderContact;
  goalId: string;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [looking, setLooking] = useState(false);
  const [message, setMessage] = useState<{ text: string; settings?: boolean } | null>(null);
  const page = contact.customer.contact.route === "contact_form";
  const noFinder = useEmailFinders()?.length === 0;

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      await saveContactEmail(goalId, contact.person_id, value.trim());
      setValue("");
      onDone();
    } catch {
      setMessage({ text: "That does not look like an email address. Check it and try again." });
    } finally {
      setSaving(false);
    }
  }

  async function find() {
    setLooking(true);
    setMessage(null);
    const result = await findContactEmail(contact.person_id);
    setLooking(false);
    if (result.kind === "found") onDone();
    else if (result.kind === "none")
      setMessage({ text: "Your email finders had no address for them. Type one if you know it." });
    else if (result.kind === "no_finder")
      setMessage({
        text: "To look addresses up, connect Hunter, Apollo or Prospeo.",
        settings: true,
      });
    else setMessage({ text: result.message });
  }

  return (
    <div className="space-y-2">
      {onCancel ? null : (
        <p className="text-sm text-ink">
          No email address yet.{" "}
          <span className="text-ink-muted">
            {contact.named_buyer
              ? noFinder
                ? "Connect Hunter or Apollo to look it up, or type it if you know it."
                : "Find it, or type it if you know it."
              : "Type one if you know it."}
            {page ? " You can also write through their contact page below." : ""}
          </span>
        </p>
      )}
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (value.trim()) void save();
        }}
      >
        <div className="w-full max-w-xs">
          <Input
            type="email"
            aria-label="Email address"
            placeholder="name@company.com"
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </div>
        <Button type="submit" variant="quiet" size="sm" loading={saving} disabled={!value.trim()}>
          Use this address
        </Button>
        {contact.named_buyer && noFinder ? (
          <Button href="/integrations" size="sm" icon={<Ic n="plug" />}>
            Connect Hunter or Apollo
          </Button>
        ) : contact.named_buyer ? (
          <Button variant="quiet" size="sm" loading={looking} onClick={() => void find()}>
            Find their email
          </Button>
        ) : null}
        {onCancel ? (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Keep the old one
          </Button>
        ) : null}
      </form>
      {message ? (
        <p role="status" className="text-sm text-ink-muted">
          {message.text}{" "}
          {message.settings ? <TextLink href={CONNECTIONS_HREF}>Open connections</TextLink> : null}
        </p>
      ) : null}
    </div>
  );
}
