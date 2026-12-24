"use client";

import { useRef } from "react";

import { changeStage, stagesOf } from "@/lib/ledger/list-actions";
import type { Item } from "@/lib/ledger/types";
import { showToast, togglePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

import { stageTone } from "./tones";

/** Where an item is now. Opens the other places it can move to. */
export function StagePicker({ item }: { item: Item }) {
  const { pipeline } = usePipeline();
  const anchor = useRef<HTMLButtonElement>(null);
  const id = `stage-${item.index}`;
  const open = useStore(uiStore).popover === id;
  const stage = item.stage ?? "New";
  const move = (to: string) => {
    if (to === stage) return togglePopover(id);
    showToast(`${item.name} moved to ${to}`, changeStage(pipeline, item, to));
  };
  return (
    <>
      <button
        type="button"
        className="stp0"
        ref={anchor}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${item.name} is in ${stage}. Move it`}
        onClick={() => togglePopover(id)}
      >
        <Chip tone={stageTone(stage)}>{stage}</Chip>
      </button>
      <Popover id={id} anchor={anchor} label={`Move ${item.name} to`}>
        <small className="pmh">Move {item.name} to</small>
        {stagesOf(pipeline).map((name) => (
          <button key={name} type="button" aria-pressed={name === stage} onClick={() => move(name)}>
            {name}
            {name === stage ? <Icon name="check" size={15} /> : null}
          </button>
        ))}
      </Popover>
    </>
  );
}
