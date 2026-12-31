"use client";

import { useId, useState, type KeyboardEvent } from "react";

import { CONTROL_CLASSES } from "./control-styles";

/** A text field with a list of ideas that opens right under it. The list filters as you
 * type, and whatever is typed is kept as it is, so an idea is never required. With
 * onPick it adds instead: a picked idea, or the typed text on Enter, goes to onPick and
 * the field clears. */
export function Combobox({
  id,
  value,
  options,
  invalid = false,
  placeholder,
  onChange,
  onPick,
}: {
  id: string;
  value: string;
  options: readonly string[];
  invalid?: boolean;
  placeholder?: string;
  onChange: (next: string) => void;
  onPick?: (value: string) => void;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = value.trim().toLowerCase();
  const shown = options.filter(
    (option) => !typed || (option.toLowerCase().includes(typed) && option.toLowerCase() !== typed),
  );
  const visible = open && shown.length > 0;

  const pick = (option: string) => {
    if (onPick) {
      onPick(option);
      onChange("");
    } else {
      onChange(option);
      setOpen(false);
    }
    setActive(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, shown.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && visible && active >= 0) {
      event.preventDefault();
      const option = shown[active];
      if (option) pick(option);
    } else if (event.key === "Enter" && onPick && value.trim()) {
      event.preventDefault();
      pick(value.trim());
    } else if (event.key === "Escape" && visible) {
      event.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={visible}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid || undefined}
        aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
        className={`${CONTROL_CLASSES} pr-9`}
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted"
      >
        &#9662;
      </span>
      {visible ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-nest border border-line bg-surface p-1 shadow-pop"
        >
          {shown.map((option, index) => (
            <li
              key={option}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className={`cursor-pointer rounded-sm px-3 py-2 text-sm text-ink touch:py-3 ${index === active ? "bg-ink/10" : "hover:bg-ink/5"}`}
              // mousedown, not click: the input's blur would close the list before a click lands.
              onMouseDown={(event) => {
                event.preventDefault();
                pick(option);
              }}
            >
              {option}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
