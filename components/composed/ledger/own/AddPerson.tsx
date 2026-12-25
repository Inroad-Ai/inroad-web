"use client";

import { useRef } from "react";

import { topicsToShare } from "@/lib/ledger/own-links-map";
import { taskId } from "@/lib/ledger/own-work";
import { closePopover, showToast, togglePopover } from "@/lib/ledger/ui-store";
import { addItem, workStore } from "@/lib/ledger/work";

import { useFirstDay } from "../shell/use-first-day";
import { Button } from "../ui/Button";
import { Popover } from "../ui/Popover";

const POPOVER = "add-person";
const read = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

/** Puts somebody the person already knows on the list and on the picture. */
export function AddPerson({ onAdded }: { onAdded: (name: string) => void }) {
  const { own } = useFirstDay();
  const anchor = useRef<HTMLButtonElement>(null);
  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = read(form, "name");
    if (!name) return;
    const known = workStore("meet")
      .get()
      .items.some((item) => item.name.toLowerCase() === name.toLowerCase());
    closePopover();
    if (known) {
      onAdded(name);
      showToast(`${name} is already on your list`);
      return;
    }
    const undo = addItem("meet", {
      id: taskId(name),
      name,
      sub: read(form, "sub") || "Someone you know",
      why: "You know each other",
      fit: read(form, "fit"),
      sure: "Not known",
      way: "You have it",
      stage: "New",
      newest: "Today",
    });
    onAdded(name);
    showToast(`${name} is on your list and on the picture`, undo);
  };
  return (
    <>
      <Button ref={anchor} icon="plus" onClick={() => togglePopover(POPOVER)}>
        Add someone I know
      </Button>
      <Popover id={POPOVER} anchor={anchor} align="end" className="wide" label="Add someone I know">
        <form className="opf" onSubmit={add}>
          <label htmlFor="person-name">Their name</label>
          <input id="person-name" name="name" type="text" required maxLength={60} />
          <label htmlFor="person-sub">What they do</label>
          <input
            id="person-sub"
            name="sub"
            type="text"
            maxLength={80}
            placeholder="Founder, Coolroof"
          />
          <label htmlFor="person-fit">What you share</label>
          <select id="person-fit" name="fit">
            {topicsToShare(own).map((topic) => (
              <option key={topic.name}>{topic.name}</option>
            ))}
          </select>
          <Button look="primary" wide type="submit">
            Add them
          </Button>
        </form>
      </Popover>
    </>
  );
}
