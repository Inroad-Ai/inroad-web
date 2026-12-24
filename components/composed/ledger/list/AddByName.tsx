"use client";

import { useState } from "react";

import { showToast } from "@/lib/ledger/ui-store";
import { addItem, workStore } from "@/lib/ledger/work";
import { ownItem } from "@/lib/ledger/work-new";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

interface AddByNameProps {
  title: string;
  label: string;
  /** The panel opened for this box, so typing starts here. */
  first?: boolean;
}

/** Puts something the person already knows on the list. */
export function AddByName({ title, label, first = false }: AddByNameProps) {
  const { pipeline } = usePipeline();
  const [name, setName] = useState("");
  const add = () => {
    const known = name.trim();
    const there = workStore(pipeline)
      .get()
      .items.some((item) => item.name.toLowerCase() === known.toLowerCase());
    if (there) return showToast(`${known} is already on your list`);
    showToast(`${known} is on your list`, addItem(pipeline, ownItem(pipeline, known)));
    setName("");
  };
  return (
    <>
      <h3>{title}</h3>
      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim()) add();
        }}
      >
        <input
          type="text"
          data-autofocus={first || undefined}
          aria-label={label}
          placeholder={label}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Button small type="submit" disabled={!name.trim()}>
          Add it
        </Button>
      </form>
    </>
  );
}
