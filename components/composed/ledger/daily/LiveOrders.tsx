"use client";

import { useState } from "react";

import { setOrders, wordsToSkip } from "@/lib/ledger/live-run";
import { LIVE_SCRIPT } from "@/lib/ledger/live-script";
import type { PipelineKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Section } from "../ui/Section";

import { SayButton } from "./SayButton";

const EXAMPLES: Record<PipelineKey, string> = {
  find: "For example: skip hotels",
  job: "For example: only paid ones",
  meet: "For example: skip investors",
  map: "For example: look at Pakistan too",
};

export function LiveOrders({ orders }: { orders: string[] }) {
  const { pipeline } = usePipeline();
  const [text, setText] = useState("");
  const tell = () => {
    const order = text.trim();
    if (!order || orders.includes(order)) return;
    const undo = setOrders(pipeline, [...orders, order]);
    setText("");
    showToast(
      wordsToSkip(order).length ? "They leave these out from now on" : "They look for this too",
      undo,
    );
  };
  return (
    <Section title="Tell the helpers something">
      <form
        className="ask lvo"
        onSubmit={(event) => {
          event.preventDefault();
          tell();
        }}
      >
        <label className="sr" htmlFor="live-order">
          Tell the helpers
        </label>
        <input
          id="live-order"
          type="text"
          value={text}
          autoComplete="off"
          placeholder={EXAMPLES[pipeline]}
          onChange={(event) => setText(event.target.value)}
        />
        <SayButton sample={LIVE_SCRIPT[pipeline].sampleOrder} onText={setText} />
        <IconButton
          icon="up"
          label="Tell them"
          className="pr"
          type="submit"
          disabled={!text.trim()}
        />
      </form>
      {orders.length ? (
        <div className="cks" aria-label="What you told them">
          {orders.map((order) => (
            <span className="ck" key={order}>
              {order}
              <button
                type="button"
                aria-label={`Take back: ${order}`}
                onClick={() =>
                  setOrders(
                    pipeline,
                    orders.filter((entry) => entry !== order),
                  )
                }
              >
                <Icon name="x" size={12} />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </Section>
  );
}
