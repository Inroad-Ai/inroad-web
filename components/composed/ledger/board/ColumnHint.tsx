"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import type { Hint } from "@/lib/ledger/work-board";
import { offerTimes } from "@/lib/ledger/work-write";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";

export function ColumnHint({ hint }: { hint: Hint }) {
  const { pipeline } = usePipeline();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const { title, detail, label, letter, page, search, times } = hint;
  return (
    <div className="ghc">
      <b>{title}</b>
      <small>{detail}</small>
      {label ? (
        <button
          type="button"
          className="lk"
          onClick={() => {
            if (letter) {
              if (times) offerTimes(pipeline, letter);
              openMessage(letter);
            } else if (page)
              router.push(`${pageHref(pipeline, page)}${search ? `?${search}` : ""}`);
          }}
        >
          {label}
        </button>
      ) : null}
    </div>
  );
}
