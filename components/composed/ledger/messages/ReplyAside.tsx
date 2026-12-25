"use client";

import type { Thread } from "@/lib/ledger/types";

import { usePipeline } from "../shell/PipelineContext";
import { useShownTime } from "../shell/use-shown-time";
import { Face } from "../ui/Face";
import { Icon } from "../ui/Icon";

import { ProofCard } from "./ProofCard";
import type { ProofPick } from "./use-proof-pick";

/** The conversation so far, what they want, and what the answer stands on. */
export function ReplyAside({ thread, proof }: { thread: Thread; proof: ProofPick }) {
  const { pipeline, info } = usePipeline();
  const shown = useShownTime();
  return (
    <aside className="pfs" aria-label="The conversation">
      <ol className="thr">
        {thread.messages.map((message) => {
          const mine = message.from === "You";
          return (
            <li key={message.time} className={mine ? "me" : ""}>
              <div className="f1">
                <Face name={mine ? info.person : message.from} size={22} />
                <b>{message.from}</b>
                <small>{shown(message.time)}</small>
              </div>
              <p>{message.text}</p>
            </li>
          );
        })}
      </ol>
      <h2 className="h2">{pipeline === "map" ? "What we learnt from it" : "What they want"}</h2>
      <ul className="wnt">
        {thread.wants.map((want) => (
          <li key={want.ask}>
            <Icon name="check" size={15} />
            <span>
              <b>{want.ask}</b>
              <small>{want.answer}</small>
            </span>
          </li>
        ))}
      </ul>
      <h2 className="h2">Your answer is based on</h2>
      {thread.proofs.map((entry) => (
        <ProofCard key={entry.id} id={entry.id} title={entry.title} proof={proof}>
          <small>{entry.quote}</small>
        </ProofCard>
      ))}
    </aside>
  );
}
