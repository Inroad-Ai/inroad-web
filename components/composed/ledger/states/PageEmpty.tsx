"use client";

import type { ReactNode } from "react";

import { isNewAccount } from "@/lib/ledger/account";
import type { PageKey, PipelineKey } from "@/lib/ledger/types";
import { openOverlay } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { useRunText } from "../shell/use-run-text";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { EmptyDrawing } from "./EmptyDrawing";
import { PAGE_COPY } from "./page-copy";

interface PageEmptyProps {
  page: PageKey;
  /** What the main button does, when it should do more than open the page it names. */
  onStart?: () => void;
  /** A form or a file button that takes the place of the two buttons. */
  children?: ReactNode;
}

const pick = (value: string | Record<PipelineKey, string>, pipeline: PipelineKey) =>
  typeof value === "string" ? value : value[pipeline];

/** Words that only fit on the first day. */
const FIRST_DAY_COPY: Partial<Record<PageKey, { emptyTitle: string; emptyText: string }>> = {
  changes: {
    emptyTitle: "Nothing changed yet",
    emptyText: "You started today. We read these pages again tomorrow at 08:00.",
  },
};

/** First use: what this page is for and one clear thing to do. */
export function PageEmpty({ page, onStart, children }: PageEmptyProps) {
  const { pipeline } = usePipeline();
  const fresh = isNewAccount(useWork());
  const act = useLedgerAction();
  const runText = useRunText();
  const copy = { ...PAGE_COPY[page], ...(fresh ? FIRST_DAY_COPY[page] : {}) };
  const start = () => {
    if (onStart) onStart();
    else if (copy.emptyStep.kind === "overlay") openOverlay(copy.emptyStep.overlay);
    else act(copy.emptyStep);
  };
  return (
    <div className="emp">
      <div>
        <div className="gic">
          <Icon name={copy.icon} size={30} />
        </div>
        <p className="big">{pick(copy.emptyTitle, pipeline)}</p>
        <p className="ld">{runText(copy.emptyText)}</p>
        {children ?? (
          <div className="rw">
            <Button look="primary" onClick={start}>
              {pick(copy.emptyButton, pipeline)}
            </Button>
            <Button icon="mic" onClick={() => openOverlay("voice")}>
              Or say what you need
            </Button>
          </div>
        )}
      </div>
      <section className="bxs ghx" aria-hidden="true">
        <small>It will look like this</small>
        <EmptyDrawing page={page} />
      </section>
    </div>
  );
}
