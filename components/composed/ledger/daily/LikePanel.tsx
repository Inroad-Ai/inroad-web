"use client";

import { lettersLike } from "@/lib/ledger/reports-ideas";

import { useOpenMessage } from "../home/use-open-message";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { ItemMark } from "../ui/ItemMark";

/** The letters that use what worked best. Each button opens the letter of the name next to it. */
export function LikePanel() {
  const { pipeline, info } = usePipeline();
  const letters = lettersLike(pipeline, useWork());
  const openMessage = useOpenMessage();
  return (
    <SidePanel title="Written with what works best">
      <p>We wrote them for you. Read each one before it goes out.</p>
      <ul className="ny2 pl0">
        {letters.map((letter) => (
          <li key={letter.id}>
            <ItemMark name={letter.name} size={30} />
            <div>
              <b>{letter.name}</b>
              <small>{letter.why}</small>
            </div>
            <Button
              small
              aria-label={`Read the ${info.draftWord} to ${letter.name}`}
              onClick={() => openMessage(letter.id)}
            >
              Read it
            </Button>
          </li>
        ))}
      </ul>
      {letters.length ? null : <p className="fn">You handled them all.</p>}
    </SidePanel>
  );
}
