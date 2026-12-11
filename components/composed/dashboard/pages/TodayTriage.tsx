"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ApiError, sendOutreachEmail, type TodayItem } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { companyDisplayName } from "@/lib/company-brief";
import { plural } from "@/lib/format";
import { SNOOZE_DAYS, type TodayChange } from "@/hooks/useTodayQueue";

import { Btn, Lm, Tag } from "@/components/ui/kit";

const FEW = 2;

const KIND: Record<
  TodayItem["kind"],
  { label: string; tone: "green" | "blue" | "amber" | "teal" }
> = {
  reply: { label: "Replied", tone: "green" },
  interview: { label: "Interview", tone: "blue" },
  follow_up: { label: "Follow up", tone: "amber" },
  reach_out: { label: "New for you", tone: "teal" },
};

function nameOf(item: TodayItem): string {
  return companyDisplayName({ domain: item.domain, homepage_title: item.homepage_title ?? null });
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

interface Props {
  items: TodayItem[];
  onChange: (item: TodayItem, change: TodayChange) => Promise<void>;
}

export function TodayTriage({ items, onChange }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  const move = useCallback(
    (step: number) => {
      if (items.length === 0) return;
      const at = Math.max(
        0,
        items.findIndex((item) => item.id === selected?.id),
      );
      setSelectedId(items[(at + step + items.length) % items.length].id);
    },
    [items, selected?.id],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === "j") move(1);
      else if (key === "k") move(-1);
      else if (key === "s" && selected) void onChange(selected, "snoozed");
      else if (key === "d" && selected) void onChange(selected, "done");
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, onChange, selected]);

  if (!selected) return null;

  return (
    <div className={`tri ${items.length <= FEW ? "few" : ""}`}>
      <div className="tri-list" role="listbox" aria-label="Things to do today">
        {items.map((item) => {
          const name = nameOf(item);
          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={item.id === selected.id}
              className={`tri-row ${item.id === selected.id ? "on" : ""}`}
              onClick={() => setSelectedId(item.id)}
            >
              <Lm i={name[0]?.toUpperCase()} c={(name.length % 6) + 1} />
              <div className="grow">
                <div className="name">{name}</div>
                <div className="why">{item.reason}</div>
              </div>
              <Tag tone={KIND[item.kind].tone}>{KIND[item.kind].label}</Tag>
            </button>
          );
        })}
      </div>
      <TriageView key={selected.id} item={selected} onChange={onChange} />
      <div className="tri-keys">
        <span>
          <span className="kbd">J</span>
          <span className="kbd">K</span>
          Move
        </span>
        <span>
          <span className="kbd">S</span>
          Snooze {SNOOZE_DAYS} days
        </span>
        <span>
          <span className="kbd">D</span>
          Done
        </span>
      </div>
    </div>
  );
}

function TriageView({ item, onChange }: { item: TodayItem; onChange: Props["onChange"] }) {
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const name = nameOf(item);
  const { contact, draft, role } = item;
  const canSend = draft?.channel === "email" && contact?.has_email === true;

  async function send() {
    if (!draft) return;
    setSending(true);
    setSendError(null);
    try {
      await sendOutreachEmail(draft.person_id, draft.sequence_index, await requireAccessToken());
      await onChange(item, "done");
    } catch (caught) {
      setSendError(
        caught instanceof ApiError && caught.code === "gmail_not_connected"
          ? "Connect Gmail first, then send."
          : caught instanceof Error
            ? caught.message
            : "Could not send that.",
      );
      setConfirming(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="tri-view">
      <div className="row" style={{ gap: 12, alignItems: "flex-start" }}>
        <Lm i={name[0]?.toUpperCase()} c={(name.length % 6) + 1} size="lg" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="row" style={{ gap: 10 }}>
            <h3 className="m" style={{ fontSize: 20, margin: 0 }}>
              {name}
            </h3>
            <Tag tone={KIND[item.kind].tone}>{KIND[item.kind].label}</Tag>
          </div>
          <div className="sm muted" style={{ marginTop: 4 }}>
            {item.reason}
            {item.days_since_contact != null
              ? `. Last message ${plural(item.days_since_contact, "day", "days")} ago`
              : ""}
          </div>
        </div>
      </div>

      {role ? (
        <div className="sm" style={{ marginTop: 16 }}>
          <span className="m">{role.title}</span>
          {role.match_score != null ? (
            <span className="green m"> · {role.match_score}% fit</span>
          ) : null}
          {role.fit_reason ? <div className="muted xs">{role.fit_reason}</div> : null}
        </div>
      ) : null}

      {contact ? (
        <div className="sm muted" style={{ marginTop: 10 }}>
          Write to <b style={{ color: "rgb(var(--color-ink))" }}>{contact.name}</b>
          {contact.title ? `, ${contact.title}` : ""}
          {contact.reason ? <div className="xs faint">{contact.reason}</div> : null}
        </div>
      ) : (
        <div className="sm muted" style={{ marginTop: 10 }}>
          No contact picked yet. Open the company to find one.
        </div>
      )}

      {draft ? (
        <>
          <div className="xs faint" style={{ marginTop: 18 }}>
            Next message, already drafted
          </div>
          <div className="tri-draft">
            {draft.subject ? <div className="m">{draft.subject}</div> : null}
            {draft.body}
          </div>
        </>
      ) : null}

      {sendError ? (
        <div className="sm rose" style={{ marginTop: 12 }}>
          {sendError}{" "}
          {sendError.startsWith("Connect Gmail") ? (
            <Link href="/integrations">Open integrations</Link>
          ) : null}
        </div>
      ) : null}

      <div className="row wrap" style={{ marginTop: 20, gap: 8 }}>
        {canSend && !confirming ? (
          <Btn kind="p" icon="send" onClick={() => setConfirming(true)}>
            Send
          </Btn>
        ) : null}
        {canSend && confirming ? (
          <>
            <Btn kind="p" icon="send" disabled={sending} onClick={() => void send()}>
              {sending ? "Sending" : `Send to ${contact?.name.split(" ")[0] ?? "them"} now`}
            </Btn>
            <Btn disabled={sending} onClick={() => setConfirming(false)}>
              Cancel
            </Btn>
          </>
        ) : null}
        <Btn kind={canSend ? "" : "p"} href={`/companies/${item.company_id}`}>
          {draft ? "Review and edit" : "Open"}
        </Btn>
        <Btn onClick={() => void onChange(item, "snoozed")}>Snooze {SNOOZE_DAYS} days</Btn>
        <Btn onClick={() => void onChange(item, "done")}>Done</Btn>
      </div>
      {canSend ? (
        <div className="xs faint" style={{ marginTop: 8 }}>
          Sends from your Gmail. There is no unsend.
        </div>
      ) : null}
    </div>
  );
}
