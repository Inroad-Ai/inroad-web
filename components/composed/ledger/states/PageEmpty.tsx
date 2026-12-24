"use client";

import type { PageKey, PipelineKey } from "@/lib/ledger/types";
import { openOverlay } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { EmptyDrawing } from "./EmptyDrawing";
import { PAGE_COPY } from "./page-copy";

interface PageEmptyProps {
  page: PageKey;
  /** What the main button does, when it should do more than open the page it names. */
  onStart?: () => void;
}

const pick = (value: string | Record<PipelineKey, string>, pipeline: PipelineKey) =>
  typeof value === "string" ? value : value[pipeline];

/** First use: what this page is for and one clear thing to do. */
export function PageEmpty({ page, onStart }: PageEmptyProps) {
  const { pipeline } = usePipeline();
  const act = useLedgerAction();
  const copy = PAGE_COPY[page];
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
        <p className="ld">{copy.emptyText}</p>
        <div className="rw">
          <Button look="primary" onClick={start}>
            {pick(copy.emptyButton, pipeline)}
          </Button>
          <Button icon="mic" onClick={() => openOverlay("voice")}>
            Or say what you need
          </Button>
        </div>
      </div>
      <section className="bxs ghx" aria-hidden="true">
        <small>It will look like this</small>
        <EmptyDrawing page={page} />
      </section>
    </div>
  );
}
