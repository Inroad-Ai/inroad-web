"use client";

import { useState } from "react";

import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { waitingMessages } from "@/lib/ledger/work";
import type { Message } from "@/lib/ledger/work";
import { REMINDER } from "@/lib/ledger/work-ids";
import { firstToRead, nextToRead, queueOf, sayTime, sendMessage } from "@/lib/ledger/work-write";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";

import { AllRead } from "./AllRead";
import { MailDesk } from "./MailDesk";
import { Queue } from "./Queue";

interface WriteDeskProps {
  /** The message named in the address. Empty opens the first one. */
  asked: string;
  justSent: boolean;
}

/** Reads the queue one by one. Sending or dropping a message opens the next. */
export function WriteDesk({ asked, justSent }: WriteDeskProps) {
  const { pipeline, info } = usePipeline();
  const work = useWork();
  const [chosen, setChosen] = useState(asked);
  const queue = queueOf(work, [asked, chosen]);
  const [sent, setSent] = useState(justSent ? (firstToRead(queue)?.draft.to ?? "") : "");
  const [sentAt, setSentAt] = useState("");
  const current =
    queue.find((message) => message.id === chosen) ??
    (work.messages.some((message) => message.id === chosen)
      ? nextToRead(work.messages, chosen)
      : null) ??
    firstToRead(queue);
  if (!current) return <AllRead />;

  const waiting = waitingMessages(work);
  const next = nextToRead(queue, current.id);
  const other = next && next.id !== current.id ? next : null;
  const open = (id: string) => {
    setChosen(id);
    setSent("");
  };
  const send = (message: Message, sendAt = "") => {
    const undo = sendMessage(pipeline, message.id, sendAt, message.draft);
    setChosen(other?.id ?? message.id);
    setSent(message.draft.to);
    setSentAt(sendAt);
    showToast(
      sendAt ? `Goes to ${message.draft.to}: ${sendAt}` : `Sent to ${message.draft.to}`,
      () => {
        undo();
        open(message.id);
      },
    );
  };

  const place = waiting.findIndex((message) => message.id === current.id) + 1;
  const title = () => {
    if (sent) return `${sentAt ? "Planned" : "Sent"}. The next one is open`;
    if (current.status === "scheduled") return `Goes to ${current.draft.to}: ${current.sendAt}`;
    if (!place) {
      const word = current.id.startsWith(REMINDER) ? "reminder" : info.draftWord;
      return `Ready to read: the ${word} to ${current.draft.to}`;
    }
    return `Ready to read: ${info.draftWord} ${place} of ${waiting.length}`;
  };
  const text = () => {
    if (sent && sentAt) return `To ${sent}, ${sayTime(sentAt)}. You can take it back until then.`;
    if (sent) return `To ${sent}, from your own address. We put the answer on your home page.`;
    return "Tap a line to see what it is based on.";
  };

  return (
    <>
      <Queue queue={queue} current={current.id} onOpen={open} />
      <div className="lh wh">
        <div role="status">
          <h2 className="big2">{title()}</h2>
          <p className="mu">{text()}</p>
        </div>
        <span className="gx" />
        <AskMenu id="draft" about={`${info.draftWord} to ${current.draft.to}`} />
        <Button onClick={() => openPanel("nofit", current.id)}>Not a fit</Button>
        {other ? (
          <Button icon="right" onClick={() => open(other.id)}>
            Next {info.draftWord}
          </Button>
        ) : null}
      </div>
      <MailDesk key={current.id} message={current} onSend={(sendAt) => send(current, sendAt)} />
    </>
  );
}
