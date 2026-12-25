"use client";

import type { Answer } from "@/lib/ledger/work-reply";

import { usePipeline } from "../shell/PipelineContext";

const NEXT = {
  find: "picks a time",
  job: "picks a time",
  meet: "confirms",
  map: "says yes",
};

/** What happens after the answer has gone. */
export function ReplyAfter({ name, answer }: { name: string; answer: Answer }) {
  const { pipeline } = usePipeline();
  const isMap = pipeline === "map";
  const steps = [
    {
      title: answer.status === "sent" ? "Sent today" : answer.sendAt.split(" ")[0] || "Today",
      text: "Goes from your own address",
    },
    {
      title: `${name} ${NEXT[pipeline]}`,
      text: isMap ? "The quote goes in with a name" : "We put it in your calendar",
    },
    {
      title: `No answer by ${isMap ? "Thursday" : "Monday"}`,
      text: isMap ? "The quote goes in without a name" : "We write one reminder for you to read",
    },
  ];
  return (
    <>
      <h2 className="h2">After you send</h2>
      <ol className="thn">
        {steps.map((step) => (
          <li key={step.title}>
            <i />
            <b>{step.title}</b>
            <small>{step.text}</small>
          </li>
        ))}
      </ol>
    </>
  );
}
