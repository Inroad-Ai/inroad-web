"use client";

import { useRouter } from "next/navigation";

import { namesBehind } from "@/lib/ledger/note-names";
import { pageHref } from "@/lib/ledger/routes";
import { closeEverything, openPanel } from "@/lib/ledger/ui-store";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { ItemMark } from "../ui/ItemMark";

/** Who a notification such as "Two companies left your list" is about, and why. */
export function NamesPanel({ arg = "" }: LayerProps) {
  const { pipeline, data } = usePipeline();
  const { items } = useWork();
  const router = useRouter();
  const names = namesBehind(pipeline, arg);
  if (!names) return null;
  const openList = () => {
    closeEverything();
    router.push(pageHref(pipeline, "list"));
  };
  return (
    <SidePanel
      title={names.title}
      footer={<Button onClick={openList}>Open {data.pageNames.list}</Button>}
    >
      <p>{names.lead}</p>
      <ul className="ny2 pl0">
        {names.rows.map((row) => {
          const item = items.find((entry) => entry.name === row.name);
          return (
            <li key={row.name}>
              <ItemMark name={row.name} size={30} />
              <div>
                <b>{row.name}</b>
                <small>{row.reason}</small>
              </div>
              {item ? (
                <Button
                  small
                  aria-label={`See more about ${row.name}`}
                  onClick={() => openPanel("item", String(item.index))}
                >
                  See more
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="fn">{names.after}</p>
    </SidePanel>
  );
}
