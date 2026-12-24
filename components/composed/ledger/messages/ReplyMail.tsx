"use client";

import { copyText } from "@/lib/ledger/own-files";
import { showToast } from "@/lib/ledger/ui-store";
import { answerText, editAnswer, sendAnswer, setAnswer, stopAnswer } from "@/lib/ledger/work-reply";
import type { Answer } from "@/lib/ledger/work-reply";
import { threadFor } from "@/lib/ledger/work-threads";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";

import { ProofSentence } from "./ProofSentence";
import { TextEditor } from "./TextEditor";
import type { ProofPick } from "./use-proof-pick";

const PLANNED = "Today 09:00";

interface ReplyMailProps {
  id: string;
  answer: Answer;
  proof: ProofPick;
  editing: boolean;
  onEditing: (editing: boolean) => void;
}

/** The answer itself, in the same thread as their message. */
export function ReplyMail({ id, answer, proof, editing, onEditing }: ReplyMailProps) {
  const { pipeline, info } = usePipeline();
  const { who } = threadFor(pipeline, id);
  const send = (sendAt = "") => {
    const undo = sendAnswer(pipeline, id, answer, sendAt);
    showToast(sendAt ? `Goes to ${who} today at 09:00` : `Sent to ${who}`, undo);
  };
  const copy = async () => {
    const done = await copyText(`${answerText(answer)}\n\n${info.person}`);
    showToast(done ? "Copied" : "Your browser did not let us copy");
  };
  const head = (
    <div className="mr">
      <span>To</span>
      <b>{who}</b>
      <span className="gx" />
      <Chip tone="no">Same email thread</Chip>
    </div>
  );

  if (editing) {
    return (
      <TextEditor
        text={answerText(answer)}
        signature={info.person}
        head={head}
        onCancel={() => onEditing(false)}
        onSave={(text) => {
          const undo = setAnswer(pipeline, id, editAnswer(answer, text));
          onEditing(false);
          showToast("Your text is saved", undo);
        }}
      />
    );
  }
  return (
    <div className="ml">
      {head}
      <div className="mb">
        {answer.greeting ? <p>{answer.greeting}</p> : null}
        {answer.lines.map((line, at) => (
          <ProofSentence
            key={`${at}-${line.text}`}
            line={line}
            proof={proof}
            fresh={answer.added.includes(line.text)}
          />
        ))}
        <p>{info.person}</p>
      </div>
      {answer.status === "sent" ? (
        <div className="mf">
          <Chip tone="gr">Sent today</Chip>
          <span className="gx" />
          <Button look="quiet" icon="copy" onClick={copy}>
            Copy
          </Button>
        </div>
      ) : (
        <div className="mf">
          <Button look="primary" icon="send" onClick={() => send()}>
            {answer.status === "open" ? "Send my answer" : "Send it now"}
          </Button>
          {answer.status === "open" ? (
            <Button icon="clock" onClick={() => send(PLANNED)}>
              Send at 09:00
            </Button>
          ) : (
            <Button
              icon="undo"
              onClick={() => showToast("It waits for you again", stopAnswer(pipeline, id, answer))}
            >
              Take it back
            </Button>
          )}
          <span className="gx" />
          <Button look="quiet" icon="edit" onClick={() => onEditing(true)}>
            Edit
          </Button>
        </div>
      )}
    </div>
  );
}
