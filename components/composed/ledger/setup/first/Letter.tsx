"use client";

import { useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { copyText } from "@/lib/ledger/own-files";
import { letterText } from "@/lib/ledger/setup-letters";
import type { FinishedLetter } from "@/lib/ledger/setup-letters";
import { SEND_AT } from "@/lib/ledger/setup-send";
import type { Draft } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";

import { SendStopNote } from "../../messages/SendStopNote";
import { Button } from "../../ui/Button";
import { Chip } from "../../ui/Chip";
import { Icon } from "../../ui/Icon";

import { LetterBody } from "./LetterBody";
import type { First } from "./use-first";

/** The written message, as the other person will read it. */
export function Letter({
  first,
  draft,
  text,
}: {
  first: First;
  draft: Draft;
  text: FinishedLetter;
}) {
  const { pipeline, editing, status, noMail, name, online, failed, letter, run } = first;
  const { draftWord } = INFO[pipeline];
  const linkedIn = noMail && !draft.email && /LinkedIn/.test(draft.emailNote);
  const [copied, setCopied] = useState(letter.copied);
  const stuck = !name || failed || !online;
  const open = status === "waiting";
  const copy = async (forForm: boolean) => {
    if (forForm && !first.mayCopy()) return;
    const done = await copyText(letterText(text));
    if (forForm) {
      setCopied(true);
      first.patch({ copied: true });
    }
    if (!done) return showToast("This browser does not let us copy. Select the text instead");
    if (!forForm) return showToast("Copied");
    if (linkedIn) return showToast(`Copied. Paste it in a message to ${draft.to} on LinkedIn`);
    showToast(`Copied. Paste it in the form of ${draft.role.split(", ").at(-1) ?? draft.to}`);
  };
  return (
    <div className="ml">
      <div className="mr">
        <span>To</span>
        <b>{draft.to}</b>
        <span className="mu">{draft.role}</span>
        <span className="gx" />
        <Chip tone={noMail ? "no" : undefined}>
          {noMail && draft.email ? "Not public" : draft.emailState}
        </Chip>
      </div>
      <div className="mr sub0">
        <span />
        <span className="mu">
          {noMail
            ? draft.email
              ? "No public email. Call the front desk or use the form on their website"
              : draft.emailNote
            : `${draft.email}. ${draft.emailNote}`}
        </span>
      </div>
      <div className="mr">
        {editing ? (
          <>
            <label className="mrl" htmlFor="setup-subject">
              Subject
            </label>
            <input
              id="setup-subject"
              className="in sbj"
              value={text.subject}
              onChange={(event) => first.patch({ subject: event.target.value })}
            />
          </>
        ) : (
          <>
            <span>Subject</span>
            <b>{text.subject}</b>
          </>
        )}
        {pipeline === "job" && run.file ? (
          <>
            <span className="gx" />
            <span className="att">
              <Icon name="file" size={14} />
              Resume attached
            </span>
          </>
        ) : null}
      </div>
      <LetterBody key={first.id} first={first} text={text} />
      {first.stop ? (
        <SendStopNote stop={first.stop} to={draft.to} thing={draftWord} onSend={first.send} />
      ) : null}
      <div className="mf">
        {!open ? (
          first.next !== null ? (
            <Button look="primary" onClick={() => first.openAt(first.next ?? 0)}>
              Read the next {draftWord}
            </Button>
          ) : (
            <Button look="primary" onClick={first.goHome}>
              Open my pipeline
            </Button>
          )
        ) : noMail ? (
          <>
            <Button
              look={copied ? "plain" : "primary"}
              icon="copy"
              disabled={!name}
              onClick={() => copy(true)}
            >
              {copied ? "Copy again" : linkedIn ? "Copy it for LinkedIn" : "Copy it for their form"}
            </Button>
            {copied ? (
              <Button look="primary" icon="check" disabled={!name} onClick={first.sentByHand}>
                I sent it
              </Button>
            ) : null}
          </>
        ) : (
          <>
            <Button look="primary" icon="send" disabled={stuck} onClick={() => first.send()}>
              Send {draftWord}
            </Button>
            <Button icon="clock" disabled={stuck} onClick={() => first.send(SEND_AT)}>
              Send tomorrow 09:00
            </Button>
            <Button icon="copy" onClick={() => copy(false)}>
              Copy
            </Button>
          </>
        )}
        <span className="gx" />
        {editing ? (
          <Button
            look="quiet"
            disabled={letter.edited === null}
            onClick={() => {
              const undo = first.patch({ edited: null, subject: "" });
              first.setEditing(false);
              showToast("Back to our words", undo);
            }}
          >
            Use our words again
          </Button>
        ) : null}
        {status === "sent" ? null : (
          <Button look="quiet" icon="edit" onClick={() => first.setEditing(!editing)}>
            {editing ? "Done editing" : "Edit"}
          </Button>
        )}
      </div>
    </div>
  );
}
