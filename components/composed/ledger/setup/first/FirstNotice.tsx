"use client";

import { INFO } from "@/lib/ledger/data";
import { messageOf, stopSending } from "@/lib/ledger/setup-send";
import type { Draft } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";
import { workStore } from "@/lib/ledger/work";
import { sayTime } from "@/lib/ledger/work-write";

import { Button } from "../../ui/Button";
import { Notice } from "../../ui/Notice";

import type { First } from "./use-first";

/** What happened to this message, or what it still needs. */
export function FirstNotice({ first, draft }: { first: First; draft: Draft }) {
  const { status, setup, pipeline, id, name, failed, online, settle } = first;
  if (status === "sent")
    return (
      <Notice
        tone="gr"
        icon="check"
        title={`Sent to ${draft.to}`}
        actions={
          setup.alsoAsked ? (
            <Button
              icon="plus"
              onClick={() => setup.alsoAsked && first.startOther(setup.alsoAsked)}
            >
              {INFO[setup.alsoAsked].name}, your other wish
            </Button>
          ) : undefined
        }
      >
        {first.noMail
          ? `You ${/LinkedIn/.test(draft.emailNote) ? "wrote on LinkedIn, so the reply comes there" : "used their form, so the reply comes to your own inbox"}. Tell us when it does.`
          : "From your own address. We watch for a reply and put it on your home page."}
      </Notice>
    );
  if (status === "later")
    return (
      <Notice
        tone="bl"
        icon="clock"
        title={`Goes to ${draft.to} ${sayTime(first.sendAt)}`}
        actions={
          <>
            <Button onClick={() => first.send()}>Send it now</Button>
            <Button
              look="quiet"
              onClick={() => {
                if (messageOf(workStore(pipeline).get(), id)?.status === "scheduled")
                  stopSending(pipeline, id, draft.to);
                settle();
              }}
            >
              Do not send
            </Button>
          </>
        }
      >
        You can change it or stop it until then.
      </Notice>
    );
  if (failed)
    return (
      <Notice
        tone="rd"
        icon="alert"
        title={`Not sent. ${setup.mail || "Gmail"} asked you to connect again`}
        actions={
          <Button onClick={() => openPanel("connect")}>
            Connect {setup.mail || "Gmail"} again
          </Button>
        }
      >
        Your message is safe and nobody received it.
      </Notice>
    );
  if (!name)
    return (
      <Notice tone="am" icon="user" title="Add your name to sign it">
        We only need it here. Everything else is ready.
      </Notice>
    );
  if (!online)
    return (
      <Notice tone="am" icon="wifi" title="You are offline">
        You can read and change the message. Sending works again when you are back.
      </Notice>
    );
  return null;
}
