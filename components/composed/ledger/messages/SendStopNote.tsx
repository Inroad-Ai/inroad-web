"use client";

import { MAIL_APPS } from "@/lib/ledger/connections-data";
import { openPanel } from "@/lib/ledger/ui-store";
import type { SendStop } from "@/lib/ledger/work-send";
import { sayTime } from "@/lib/ledger/work-write";

import { Button } from "../ui/Button";
import { Notice } from "../ui/Notice";

interface SendStopNoteProps {
  stop: SendStop;
  to: string;
  /** What did not go: "email", "note" or "answer". */
  thing: string;
  onSend: (sendAt: string) => void;
}

/** Why the message did not go, and the one thing that helps. */
export function SendStopNote({ stop, to, thing, onSend }: SendStopNoteProps) {
  if (stop.kind === "left") {
    const [name = stop.entry] = stop.entry.split(", ");
    return (
      <Notice
        tone="am"
        icon="alert"
        title={`${name} is on your left out list`}
        actions={
          <Button small onClick={() => openPanel("left")}>
            Open the list
          </Button>
        }
      >
        We never write to people and companies on that list, so this {thing} did not go.
      </Notice>
    );
  }
  if (stop.kind === "email") {
    return (
      <Notice
        tone="am"
        icon="alert"
        title={
          stop.connected ? `We may not send from your ${stop.app}` : "Your email is not connected"
        }
        actions={
          stop.connected ? (
            <Button small look="primary" onClick={() => openPanel("app", stop.app)}>
              Let us send
            </Button>
          ) : (
            MAIL_APPS.map(({ name }, index) => (
              <Button
                key={name}
                small
                look={index === 0 ? "primary" : "plain"}
                onClick={() => openPanel("app", name)}
              >
                Connect {name}
              </Button>
            ))
          )
        }
      >
        Nothing went to {to}. Your {thing} is safe here and goes when you press Send again.
      </Notice>
    );
  }
  const when = stop.day === "Today" ? "today" : sayTime(stop.day);
  return (
    <Notice
      tone="am"
      icon="clock"
      title={`${stop.most} ${stop.most === 1 ? "message" : "messages"} ${when} is the most you allow`}
      actions={
        stop.next ? (
          <Button small look="primary" icon="clock" onClick={() => onSend(stop.next)}>
            Send it {sayTime(stop.next)}
          </Button>
        ) : null
      }
    >
      {stop.next
        ? `This one did not go. The rest can go ${sayTime(stop.next.split(" ")[0] ?? "")}. You can change the number in Settings.`
        : "This one did not go, and the next days are full too. You can change the number in Settings."}
    </Notice>
  );
}
