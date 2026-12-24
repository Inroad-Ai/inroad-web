"use client";

import { useRef } from "react";
import type { KeyboardEvent, ReactNode, RefObject } from "react";

import { closeOverlay, openOverlay } from "@/lib/ledger/ui-store";

import { useFocusTrap } from "../overlays/use-focus-trap";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

interface CommandBoxProps {
  name: string;
  icon: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  /** The id of the row that Enter opens. */
  active: string;
  list: RefObject<HTMLDivElement | null>;
  keys: { keys: string[]; does: string }[];
  children: ReactNode;
}

/** The box that Quick actions and Search share: typing on top, a list to pick from under it. */
export function CommandBox(props: CommandBoxProps) {
  const { name, icon, placeholder, value, onChange, onKeyDown, active, list, keys } = props;
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(box, closeOverlay);
  return (
    <>
      <div className="ov" onClick={closeOverlay} />
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label={name}
        ref={box}
        onKeyDown={onKeyDown}
      >
        <div className="cmi">
          <Icon name={icon} size={18} />
          <input
            type="text"
            role="combobox"
            aria-label={placeholder}
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={active}
            autoComplete="off"
            data-autofocus
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
          <Button small icon="mic" className="talk" onClick={() => openOverlay("voice")}>
            Say it
          </Button>
          <button type="button" className="cmx" aria-label="Close" onClick={closeOverlay}>
            <Icon name="x" size={18} />
          </button>
        </div>
        <div id="cmd-list" role="listbox" aria-label={name} ref={list}>
          {props.children}
        </div>
        <div className="cmf">
          {keys.map((entry) => (
            <span key={entry.does}>
              {entry.keys.map((key) => (
                <kbd key={key}>{key}</kbd>
              ))}{" "}
              {entry.does}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
