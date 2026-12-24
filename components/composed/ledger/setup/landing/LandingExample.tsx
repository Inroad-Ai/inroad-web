import { INFO } from "@/lib/ledger/data";
import type { PipelineKey } from "@/lib/ledger/types";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";

/** Two facts, and the message that uses them. */
export function LandingExample({
  pipeline,
  onStart,
}: {
  pipeline: PipelineKey;
  onStart: () => void;
}) {
  const { draft } = INFO[pipeline];
  const proofs = draft.groups[0]?.proofs.slice(0, 2) ?? [];
  const joined = proofs.at(-1)?.id;
  return (
    <section className="lsh" aria-label="Example">
      <div className="lp0">
        <small>We found this</small>
        {proofs.map(({ id, title, quote, source }) => (
          <div key={id} className={`pf ${id === joined ? "on" : ""}`}>
            <span className="f1">
              <i className="tg">{id}</i>
              <b>{title}</b>
            </span>
            <q>{quote}</q>
            <small>
              <Icon name="link" size={13} />
              {source}
            </small>
          </div>
        ))}
      </div>
      <svg className="lnl" viewBox="0 0 120 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 142C60 142 60 92 120 92" />
      </svg>
      <div className="ml">
        <div className="mr">
          <span>To</span>
          <b>{draft.to}</b>
          <span className="mu">{draft.role}</span>
        </div>
        <div className="mb">
          <p>{draft.greeting}</p>
          {draft.body.slice(0, 3).map(({ text, proofId }) => (
            <p key={text} className={proofId && proofId === joined ? "hi" : ""}>
              {text} {proofId ? <i className="tg">{proofId}</i> : null}
            </p>
          ))}
        </div>
        <div className="mf">
          <Button look="primary" icon="send" onClick={onStart}>
            You press send
          </Button>
          <span className="mu">Every line shows where it comes from</span>
        </div>
      </div>
    </section>
  );
}
