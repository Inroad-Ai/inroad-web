"use client";

import { changeExchange, noteReport } from "@/lib/ledger/chat";
import { plainText } from "@/lib/ledger/chat-rich";
import type { ChatAction, Exchange } from "@/lib/ledger/chat-types";
import { copyText, downloadPdf } from "@/lib/ledger/own-files";
import type { PdfBlock } from "@/lib/ledger/own-pdf";
import { TODAY_TEXT } from "@/lib/ledger/task-days";
import { openPanel, showToast } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Mark } from "../ui/Mark";

import { AnswerParts } from "./AnswerParts";
import { RichLines } from "./RichLines";
import { useReading } from "./use-reading";

interface ChatAnswerProps {
  exchange: Exchange;
  /** Follow-up questions stand only under the newest answer. */
  last: boolean;
  /** Keeps the reading face, for the picture of a page that still loads. */
  frozen?: boolean;
  onAction: (action: ChatAction) => void;
}

function reportOf({ question, answer }: Exchange): PdfBlock[] {
  return [
    { kind: "title", text: question },
    ...plainText(answer.text)
      .split("\n")
      .map((text): PdfBlock => ({ kind: "text", text })),
    ...(answer.chart
      ? [
          { kind: "heading" as const, text: answer.chart.title },
          { kind: "bars" as const, bars: answer.chart.bars },
        ]
      : []),
    ...(answer.table
      ? [
          { kind: "heading" as const, text: answer.table.title },
          ...answer.table.rows.map((row): PdfBlock => ({ kind: "text", text: row.join(", ") })),
        ]
      : []),
    ...(answer.list
      ? [
          { kind: "heading" as const, text: answer.list.title },
          ...answer.list.rows.map((row): PdfBlock => ({
            kind: "text",
            text: `${row.name}: ${row.why}`,
          })),
        ]
      : []),
    { kind: "small", text: `We read: ${answer.steps.join(", ")}. ${TODAY_TEXT}` },
  ];
}

export function ChatAnswer({ exchange, last, frozen = false, onAction }: ChatAnswerProps) {
  const { pipeline } = usePipeline();
  const { id, answer, status, feedback } = exchange;
  const steps = answer.steps.length ? answer.steps : ["Read your question"];
  const change = (part: Partial<Exchange>) => changeExchange(pipeline, id, part);
  const reading = status === "reading" || frozen;
  const walked = useReading(status === "reading" && !frozen, steps.length, () =>
    change({ status: "done" }),
  );
  const step = frozen ? Math.min(1, steps.length - 1) : walked;

  if (reading)
    return (
      <div className="ans" aria-busy>
        <div className="f1 stp0">
          <Mark size={24} />
          <span className="sn" />
          <b>{steps[step]}</b>
          <span className="mu">
            Step {step + 1} of {steps.length}
          </span>
          {frozen ? null : (
            <Button small icon="stop" onClick={() => change({ status: "stopped" })}>
              Stop
            </Button>
          )}
        </div>
        <i className="sk w84" />
        <i className="sk w62" />
      </div>
    );
  if (status === "stopped")
    return (
      <div className="ans">
        <div className="f1 stp0">
          <Mark size={24} />
          <b>You stopped this answer</b>
          <Button small icon="redo" onClick={() => change({ status: "reading" })}>
            Answer it now
          </Button>
        </div>
      </div>
    );

  const parts = answer.chart || answer.table || answer.list?.rows.length;
  const saveReport = () => {
    downloadPdf(
      `${exchange.question.replace(/[^\w ]+/g, "")}.pdf`,
      exchange.question,
      reportOf(exchange),
    );
    if (!exchange.saved) noteReport(pipeline, exchange.question);
    change({ saved: true });
    showToast("Saved as a PDF on this computer. It is in your history too.");
  };
  const judge = (value: "yes" | "no") => {
    const undo = change({ feedback: feedback === value ? "" : value });
    if (value === "no" && feedback !== "no")
      showToast("We marked it as wrong. Change your question, or look at the sources.", undo);
  };
  return (
    <div className="ans">
      <div className="f1 stp0">
        <Mark size={24} />
        {answer.steps.map((entry) => (
          <span key={entry}>
            <Icon name="check" size={14} />
            {entry}
          </span>
        ))}
      </div>
      <p className="anp">
        <RichLines text={answer.text} />
      </p>
      <AnswerParts answer={answer} onAction={onAction} />
      <div className="rw">
        {answer.buttons.map((entry, index) => (
          <Button
            key={entry.label}
            look={index ? "plain" : "primary"}
            icon={entry.icon || undefined}
            onClick={() => onAction(entry.action)}
          >
            {entry.label}
          </Button>
        ))}
        {parts && answer.known ? (
          <Button icon={exchange.saved ? "check" : "bars"} onClick={saveReport}>
            {exchange.saved ? "Save the report again" : "Save as a report"}
          </Button>
        ) : null}
        {answer.steps.length ? (
          <Button icon="link" onClick={() => openPanel("src", `Ask InRoad||${exchange.question}`)}>
            Where is this from?
          </Button>
        ) : null}
        <span className="anf">
          <IconButton
            icon="copy"
            label="Copy this answer"
            size={15}
            onClick={async () =>
              showToast(
                (await copyText(plainText(answer.text)))
                  ? "Copied"
                  : "The browser did not let us copy. Select it.",
              )
            }
          />
          <span className="mu">Was this right?</span>
          <button
            type="button"
            className={feedback === "yes" ? "ck on" : "ck"}
            aria-pressed={feedback === "yes"}
            onClick={() => judge("yes")}
          >
            Yes
          </button>
          <button
            type="button"
            className={feedback === "no" ? "ck on" : "ck"}
            aria-pressed={feedback === "no"}
            onClick={() => judge("no")}
          >
            No
          </button>
        </span>
      </div>
      {last && answer.followUps.length ? (
        <div className="cks fo">
          {answer.followUps.map((question) => (
            <button
              key={question}
              type="button"
              className="ck"
              onClick={() => onAction({ kind: "ask", question })}
            >
              {question}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
