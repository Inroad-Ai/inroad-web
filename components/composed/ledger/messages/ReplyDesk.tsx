"use client";

import { useMemo, useRef, useState } from "react";

import { useStore } from "@/lib/ledger/use-store";
import { answerNow, keepCut } from "@/lib/ledger/words-apply";
import { wordsStores } from "@/lib/ledger/words-store";
import { answerStores, firstAnswer, setAnswer } from "@/lib/ledger/work-reply";
import type { Answer } from "@/lib/ledger/work-reply";
import { MAIN, threadFor, threadTitle } from "@/lib/ledger/work-threads";
import { sayTime } from "@/lib/ledger/work-write";

import { LaterMenu } from "../home/LaterMenu";
import { usePipeline } from "../shell/PipelineContext";
import { AskMenu } from "../ui/AskMenu";
import { Face } from "../ui/Face";

import { ProofLine } from "./ProofLine";
import { ReplyAfter } from "./ReplyAfter";
import { ReplyAside } from "./ReplyAside";
import { ReplyBrief } from "./ReplyBrief";
import { ReplyChange } from "./ReplyChange";
import { ReplyMail } from "./ReplyMail";
import { ReplyTimes } from "./ReplyTimes";
import { useProofPick } from "./use-proof-pick";

/** One conversation: what they said on the left, the answer on the right. */
export function ReplyDesk({ id }: { id: string }) {
  const { pipeline } = usePipeline();
  const box = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  const thread = threadFor(pipeline, id);
  const words = useStore(wordsStores.of(pipeline));
  const saved = useStore(answerStores.of(pipeline))[id] ?? firstAnswer(pipeline, id);
  const answer = useMemo(
    () => answerNow(pipeline, thread.who, saved, words),
    [pipeline, thread.who, saved, words],
  );
  const proof = useProofPick(answer.lines);
  const [name = thread.who] = thread.who.split(" ");
  const save = (next: Answer) => setAnswer(pipeline, id, keepCut(saved, answer, next));
  const open = answer.status === "open";
  const title =
    answer.status === "sent"
      ? `You answered ${name}`
      : open
        ? threadTitle(pipeline, id)
        : `Your answer goes to ${name} ${sayTime(answer.sendAt).replace(" ", " at ")}`;

  return (
    <>
      <div className="lh wh">
        <div className="f1">
          <Face name={thread.who} size={40} />
          <div role="status">
            <h2 className="big2">{title}</h2>
            <p className="mu">
              {answer.status === "sent"
                ? "From your own address. We put the next answer on your home page."
                : `${thread.role}. About “${thread.about}”`}
            </p>
          </div>
        </div>
        <span className="gx" />
        <AskMenu id="reply" about={`Answer to ${thread.who}`} />
        {open && id === MAIN ? (
          <LaterMenu
            look="plain"
            label="Answer later"
            step={{ id: "reply", name: `Your answer to ${thread.who}` }}
          />
        ) : null}
      </div>
      <div className="fg rp0" ref={box}>
        <ReplyAside thread={thread} proof={proof} />
        {editing ? null : <ProofLine box={box} proofId={proof.active} watch={answer} />}
        <div className="mc">
          <ReplyMail
            id={id}
            answer={answer}
            proof={proof}
            editing={editing}
            onEditing={setEditing}
          />
          {pipeline === "map" ? (
            <ReplyBrief id={id} thread={thread} />
          ) : open && !editing ? (
            <ReplyTimes answer={answer} onChange={save} />
          ) : null}
          <div className="rf">
            {open && !editing ? <ReplyChange answer={answer} onChange={save} /> : null}
            <ReplyAfter name={name} answer={answer} />
          </div>
        </div>
      </div>
    </>
  );
}
