"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { closeEverything } from "@/lib/ledger/ui-store";
import { BOARD_COPY } from "@/lib/ledger/work-board";
import { REMINDER } from "@/lib/ledger/work-letters";
import { goesAt } from "@/lib/ledger/work-links";
import { LOST } from "@/lib/ledger/work-lost";

import { useOpenMessage } from "../home/use-open-message";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { ItemMark } from "../ui/ItemMark";

/** Who said no, why, and what we do differently now. */
export function LostPanel() {
  const { pipeline } = usePipeline();
  const work = useWork();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const { rows, learnt } = LOST[pipeline];
  const nextFor = (name: string, next: string) => {
    if (pipeline !== "map") return next;
    const card = work.board.flatMap(({ cards }) => cards).find((entry) => entry.name === name);
    const reminder = work.messages.find((message) => message.id === `${REMINDER}${card?.id}`);
    if (reminder?.status === "sent") return "Reminder sent today";
    return reminder?.status === "scheduled" ? `Reminder ${goesAt(reminder.sendAt)}` : next;
  };
  const act = () => {
    if (pipeline === "map") {
      openMessage(`${REMINDER}dr-lin-wei`);
      return;
    }
    closeEverything();
    router.push(pageHref(pipeline, "rules"));
  };
  return (
    <SidePanel
      title={BOARD_COPY[pipeline].lostTitle}
      footer={
        <Button look="primary" wide onClick={act}>
          {pipeline === "map" ? "Read the reminders" : "See this rule"}
        </Button>
      }
    >
      <ul className="ny2 pl0">
        {rows.map((row) => (
          <li key={row.name}>
            <ItemMark name={row.name} size={30} />
            <div>
              <b>{row.name}</b>
              <small>{row.reason}</small>
            </div>
            <small>{nextFor(row.name, row.next)}</small>
          </li>
        ))}
      </ul>
      <div className="pv">
        <h3>What we learnt</h3>
        <p>{learnt}</p>
      </div>
    </SidePanel>
  );
}
