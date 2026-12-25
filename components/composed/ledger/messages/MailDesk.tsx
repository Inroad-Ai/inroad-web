"use client";

import { useRef, useState } from "react";

import { resumeStore } from "@/lib/ledger/own-resume";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import type { Message } from "@/lib/ledger/work";
import { isApplication } from "@/lib/ledger/work-ids";
import { receiverOf } from "@/lib/ledger/work-send";
import { saveEdit, wishesOf } from "@/lib/ledger/work-write";

import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { Icon } from "../ui/Icon";

import { MailActions } from "./MailActions";
import { MailEditor } from "./MailEditor";
import { MailEnd } from "./MailEnd";
import { MailHead } from "./MailHead";
import { ProofCard } from "./ProofCard";
import { ProofLine } from "./ProofLine";
import { ProofSentence } from "./ProofSentence";
import { RefineBox } from "./RefineBox";
import { SendStopNote } from "./SendStopNote";
import { useProofPick } from "./use-proof-pick";
import { useSendStop } from "./use-send-stop";

interface MailDeskProps {
  message: Message;
  onSend: (sendAt?: string) => void;
}

/** What we found on the left, the message on the right, and a line between the two. */
export function MailDesk({ message, onSend }: MailDeskProps) {
  const { pipeline, info } = usePipeline();
  const box = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  const { draft } = message;
  const proof = useProofPick(draft.body);
  const { added } = wishesOf(pipeline, message);
  const { stop, mayGo } = useSendStop(
    receiverOf(message.id, message.about, draft),
    message.status === "scheduled" ? message.sendAt : "",
  );
  const send = (sendAt = "") => {
    if (mayGo(sendAt)) onSend(sendAt);
  };
  const { fresh } = useFirstDay();
  const resume = useStore(resumeStore);
  const withResume =
    pipeline === "job" &&
    isApplication(message.id) &&
    (!fresh || resume.lines.length > 0 || resume.file !== "");

  return (
    <div className="fg" ref={box}>
      <aside className="pfs" aria-label="What each line is based on">
        {draft.groups.map((group) => (
          <section key={group.title}>
            <h2 className="h2">{group.title}</h2>
            {group.proofs.map((entry) => (
              <ProofCard key={entry.id} id={entry.id} title={entry.title} proof={proof}>
                <q>{entry.quote}</q>
                <small>
                  <Icon name="link" size={14} />
                  {entry.source}
                </small>
              </ProofCard>
            ))}
          </section>
        ))}
        {draft.leftOut.text ? (
          <div className="out">
            <b>Found, not used</b>
            <p>{draft.leftOut.text}</p>
            <small>{draft.leftOut.reason}</small>
          </div>
        ) : null}
      </aside>
      {editing ? null : <ProofLine box={box} proofId={proof.active} watch={draft} />}
      <div className="mc">
        {editing ? (
          <MailEditor
            draft={draft}
            withResume={withResume}
            onCancel={() => setEditing(false)}
            onSave={(text, subject) => {
              showToast("Your text is saved", saveEdit(pipeline, message, text, subject));
              setEditing(false);
            }}
          />
        ) : (
          <div className="ml">
            <MailHead draft={draft} withResume={withResume} />
            <div className="mb">
              {draft.greeting ? <p>{draft.greeting}</p> : null}
              {draft.body.map((line, at) => (
                <ProofSentence
                  key={`${at}-${line.text}`}
                  line={line}
                  proof={proof}
                  fresh={added.includes(line.text)}
                  sent={message.status === "sent"}
                />
              ))}
              <MailEnd />
            </div>
            {stop ? (
              <SendStopNote stop={stop} to={draft.to} thing={info.draftWord} onSend={send} />
            ) : null}
            <MailActions
              message={message}
              mayGo={mayGo}
              onSend={send}
              onEdit={() => setEditing(true)}
            />
          </div>
        )}
        {editing ? null : <RefineBox message={message} />}
      </div>
    </div>
  );
}
