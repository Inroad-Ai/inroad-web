"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { onTheWay } from "@/lib/ledger/work-approvals";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { ItemMark } from "../ui/ItemMark";

import { useOpenMessage } from "./use-open-message";

/** The messages that left or have a time, while we wait for an answer. */
export function OnItsWay() {
  const { pipeline } = usePipeline();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const list = onTheWay(useWork());
  if (!list.length) return null;
  return (
    <section className="bxs">
      <h2>On its way</h2>
      <ul className="ny">
        {list.map((entry) => (
          <li key={entry.id}>
            <ItemMark name={entry.about} size={30} />
            <div>
              <b>{entry.title}</b>
              <small>{entry.detail}</small>
            </div>
            <Button
              small
              aria-label={`${entry.sent ? "See the board" : "Open it"}: ${entry.title}`}
              onClick={() =>
                entry.sent ? router.push(pageHref(pipeline, "board")) : openMessage(entry.id)
              }
            >
              {entry.sent ? "See the board" : "Open it"}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
