"use client";

import { useId, useState } from "react";

import { readLink } from "@/lib/ledger/context-link";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** Adds the address of a page to a question. The field opens in the place of the button. */
export function ContextLink({ onAdd }: { onAdd: (link: string) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState(false);

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)}>
        <Icon name="link" size={15} />A link
      </button>
    );
  const add = () => {
    const link = readLink(text);
    if (link) onAdd(link);
    else setWrong(true);
  };
  return (
    // The box to ask is a form already, so this one cannot be a form of its own.
    <div className="cxl">
      <label htmlFor={id}>Address of the page</label>
      <div>
        <input
          id={id}
          type="text"
          inputMode="url"
          autoFocus
          autoComplete="off"
          placeholder="shop.example/prices"
          value={text}
          aria-invalid={wrong}
          aria-describedby={`${id}-help`}
          onChange={(event) => {
            setText(event.target.value);
            setWrong(false);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            add();
          }}
        />
        <Button small onClick={add}>
          Add
        </Button>
      </div>
      <small id={`${id}-help`} className={wrong ? "er" : undefined} role="status">
        {wrong
          ? "This does not look like an address. Try shop.example/prices"
          : "This preview keeps the address but does not open the page."}
      </small>
    </div>
  );
}
