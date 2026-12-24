import type { ReactNode } from "react";

import type { ProofPick } from "./use-proof-pick";

interface ProofCardProps {
  id: string;
  title: string;
  proof: ProofPick;
  children: ReactNode;
}

export function ProofCard({ id, title, proof, children }: ProofCardProps) {
  return (
    <button
      type="button"
      className={proof.active === id ? "pf on" : "pf"}
      data-pf={id}
      aria-pressed={proof.picked === id}
      onClick={() => proof.pick(id)}
      onMouseEnter={() => proof.hover(id)}
      onMouseLeave={() => proof.hover("")}
      onFocus={() => proof.hover(id)}
      onBlur={() => proof.hover("")}
    >
      <span className="f1">
        <i className="tg">{id}</i>
        <b>{title}</b>
      </span>
      {children}
    </button>
  );
}
