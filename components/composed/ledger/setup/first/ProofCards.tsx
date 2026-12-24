import type { Draft } from "@/lib/ledger/types";

import { Icon } from "../../ui/Icon";

interface ProofCardsProps {
  draft: Draft;
  active: string;
  onPick: (id: string) => void;
}

/** What each line is based on, word for word, with the page it came from. */
export function ProofCards({ draft, active, onPick }: ProofCardsProps) {
  return (
    <aside className="pfs" aria-label="What each line is based on">
      {draft.groups.map((group) => (
        <div className="pfg" key={group.title}>
          <h2 className="h2">{group.title}</h2>
          {group.proofs.map((proof) => (
            <button
              key={proof.id}
              type="button"
              className={`pf ${active === proof.id ? "on" : ""}`}
              aria-pressed={active === proof.id}
              onClick={() => onPick(proof.id)}
            >
              <span className="f1">
                <i className="tg">{proof.id}</i>
                <b>{proof.title}</b>
              </span>
              <q>{proof.quote}</q>
              <small>
                <Icon name="link" size={13} />
                {proof.source}
              </small>
            </button>
          ))}
        </div>
      ))}
      <div className="out">
        <b>Found, not used</b>
        <p>{draft.leftOut.text}</p>
        <small>{draft.leftOut.reason}</small>
      </div>
    </aside>
  );
}
