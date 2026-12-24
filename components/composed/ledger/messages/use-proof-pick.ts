"use client";

import { useState } from "react";

import type { DraftLine } from "@/lib/ledger/types";

export interface ProofPick {
  /** The proof that is joined now: the one under the pointer, else the picked one. */
  active: string;
  picked: string;
  pick: (proofId: string) => void;
  hover: (proofId: string) => void;
}

/** Which proof and sentence are joined. The first proof is joined until somebody picks another. */
export function useProofPick(lines: DraftLine[]): ProofPick {
  const [chosen, setChosen] = useState("");
  const [under, setUnder] = useState("");
  const known = (id: string) => Boolean(id) && lines.some((line) => line.proofId === id);
  const first = lines.find((line) => line.proofId)?.proofId ?? "";
  const picked = known(chosen) ? chosen : first;
  return {
    active: known(under) ? under : picked,
    picked,
    pick: setChosen,
    hover: setUnder,
  };
}
