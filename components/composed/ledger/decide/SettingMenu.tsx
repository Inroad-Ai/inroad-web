"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

import { closePopover, togglePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

interface SettingMenuProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  /** The option in use, when the button shows other words than that option. */
  picked?: string;
  onPick: (value: string) => void;
  /** More things to do, under the choices. */
  children?: ReactNode;
}

/** Shows the choice that is on. Pressing it lists the others. */
export function SettingMenu({
  id,
  label,
  value,
  options,
  picked = value,
  onPick,
  children,
}: SettingMenuProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const popover = `set-${id}`;
  const open = useStore(uiStore).popover === popover;
  return (
    <>
      <button
        type="button"
        ref={anchor}
        className="b s"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${picked}`}
        onClick={() => togglePopover(popover)}
      >
        {value}
        <Icon name="down" size={13} />
      </button>
      <Popover id={popover} anchor={anchor} align="end" label={label}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === picked}
            onClick={() => {
              closePopover();
              if (option !== picked) onPick(option);
            }}
          >
            {option === picked ? <Icon name="check" size={15} /> : <i className="pgap" />}
            {option}
          </button>
        ))}
        {children}
      </Popover>
    </>
  );
}
