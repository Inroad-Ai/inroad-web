"use client";

import { markHits } from "@/lib/ledger/search-rank";

import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";

interface CommandRowProps {
  id: string;
  name: string;
  why: string;
  icon: string;
  /** Draws the mark or face of this company or person in place of the icon. */
  mark?: string;
  blue?: boolean;
  /** The typed words, marked where they appear. */
  typed?: string;
  on: boolean;
  onPick: () => void;
  onPoint: () => void;
}

export function CommandRow(props: CommandRowProps) {
  const { id, name, why, icon, mark, blue, typed = "", on, onPick, onPoint } = props;
  const marked = (text: string) =>
    markHits(text, typed).map((part, index) =>
      part.hit ? <mark key={index}>{part.text}</mark> : part.text,
    );
  return (
    <button
      type="button"
      id={id}
      role="option"
      aria-selected={on}
      tabIndex={-1}
      className={on ? "cmr on" : "cmr"}
      onClick={onPick}
      onMouseMove={on ? undefined : onPoint}
    >
      {mark ? (
        <ItemMark name={mark} size={28} />
      ) : (
        <i className={blue ? "ico bl" : "ico"}>
          <Icon name={icon} size={16} />
        </i>
      )}
      <b>{marked(name)}</b>
      {why ? <small>{marked(why)}</small> : null}
    </button>
  );
}
