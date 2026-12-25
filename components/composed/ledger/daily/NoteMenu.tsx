"use client";

import { useRef } from "react";

import { closePopover, togglePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Popover } from "../ui/Popover";

interface NoteMenuProps {
  id: string;
  title: string;
  fresh: boolean;
  onFresh: (fresh: boolean) => void;
  onRemove: () => void;
}

/** What else can be done with one notification, each with its own words. */
export function NoteMenu({ id, title, fresh, onFresh, onRemove }: NoteMenuProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const popover = `note-${id}`;
  const open = useStore(uiStore).popover === popover;
  const run = (step: () => void) => () => {
    closePopover();
    step();
  };
  return (
    <span className="nta" ref={anchor}>
      <IconButton
        icon="more"
        label={`More for ${title}`}
        tip="Mark as read or remove"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => togglePopover(popover)}
      />
      <Popover id={popover} anchor={anchor} align="end" label={`More for ${title}`}>
        <button type="button" onClick={run(() => onFresh(!fresh))}>
          <Icon name={fresh ? "check" : "mail"} size={15} />
          {fresh ? "Mark as read" : "Mark as not read"}
        </button>
        <button type="button" onClick={run(onRemove)}>
          <Icon name="x" size={15} />
          Remove this
        </button>
      </Popover>
    </span>
  );
}
