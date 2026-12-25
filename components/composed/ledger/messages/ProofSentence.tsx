import type { DraftLine } from "@/lib/ledger/types";

import { WrongFactNote } from "./WrongFactNote";
import type { ProofPick } from "./use-proof-pick";

interface ProofSentenceProps {
  line: DraftLine;
  proof: ProofPick;
  /** Added by the person, shown in green. */
  fresh?: boolean;
  /** The message is out, so the line cannot change any more. */
  sent?: boolean;
}

/** One sentence of a message. With a proof it can be picked, which joins it to its card. */
export function ProofSentence({ line, proof, fresh, sent }: ProofSentenceProps) {
  const id = line.proofId;
  if (!id) {
    return (
      <p className={fresh ? "nw1" : undefined}>
        {line.text}
        {fresh ? <i className="tg gr">new</i> : null}
        <WrongFactNote text={line.text} sent={sent} />
      </p>
    );
  }
  return (
    <p className={proof.active === id ? "hi" : undefined} data-ln={id}>
      <button
        type="button"
        aria-pressed={proof.picked === id}
        onClick={() => proof.pick(id)}
        onMouseEnter={() => proof.hover(id)}
        onMouseLeave={() => proof.hover("")}
        onFocus={() => proof.hover(id)}
        onBlur={() => proof.hover("")}
      >
        {line.text} <i className="tg">{id}</i>
      </button>
      <WrongFactNote text={line.text} sent={sent} />
    </p>
  );
}
