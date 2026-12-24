"use client";

import { openPanel } from "@/lib/ledger/ui-store";

import { IconButton } from "../ui/IconButton";

import { EditText } from "./EditText";

interface BriefTextProps {
  id: string;
  as: "h3" | "p" | "q";
  label: string;
  value: string;
  editing: boolean;
  onEdit: () => void;
  onSave: (text: string) => void;
  onCancel: () => void;
}

const SOURCES: Record<string, string> = { "1": "Company register", "2": "Their pricing page" };

/** One text in the brief. A number such as [1] becomes a button that opens its source. */
export function BriefText(props: BriefTextProps) {
  const { id, as: Tag, label, value, editing, onEdit, onSave, onCancel } = props;
  if (editing)
    return (
      <EditText
        label={label}
        value={value}
        hint={value.includes("[1]") ? "Keep [1] and [2]. They open your sources." : undefined}
        onSave={onSave}
        onCancel={onCancel}
      />
    );
  return (
    <div className="bft" id={`brief-${id}`} tabIndex={-1}>
      <Tag>
        {Tag === "q" ? "“" : null}
        {value.split(/(\[\d\])/).map((piece, index) => {
          const number = /^\[(\d)\]$/.exec(piece)?.[1];
          if (!number) return piece;
          return (
            <button
              key={index}
              type="button"
              className="tg"
              aria-label={`Source ${number}`}
              data-tip="See where this comes from"
              onClick={() => openPanel("src", SOURCES[number])}
            >
              {number}
            </button>
          );
        })}
        {Tag === "q" ? "”" : null}
      </Tag>
      <span className="rib">
        <IconButton
          icon="edit"
          size={15}
          label={`Change ${label.toLowerCase()}`}
          onClick={onEdit}
        />
      </span>
    </div>
  );
}
