"use client";

import { INFO } from "@/lib/ledger/data";
import { openRow } from "@/lib/ledger/setup-finish";
import { rowDraft } from "@/lib/ledger/setup-letters";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";

import type { Live } from "./use-live";

export function LiveFooter({ live }: { live: Live }) {
  const { pipeline, run } = live;
  const { draftWord } = INFO[pipeline];
  const draft = rowDraft(pipeline, openRow(pipeline, run), "", run.why);
  return (
    <footer className="bt">
      <span className="f1">
        <Icon name="mail" size={18} />
        <b>Your first {draftWord} is ready to read</b>
        {draft ? (
          <span className="mu">
            To {draft.to}, {draft.role}
          </span>
        ) : null}
      </span>
      <span className="gx" />
      <Button onClick={live.readLater}>Read it later</Button>
      <Button look="primary" onClick={live.read}>
        Read the {draftWord}
      </Button>
    </footer>
  );
}
