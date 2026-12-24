"use client";

import { useState } from "react";

import { closePanel } from "@/lib/ledger/ui-store";

import { SidePanel } from "../overlays/SidePanel";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

import { useSettings } from "./use-settings";

export function LeaveOutPanel() {
  const { settings, save } = useSettings();
  const [text, setText] = useState("");
  const list = settings.leaveOut;
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    const who = text.trim();
    if (!who) return;
    setText("");
    save({ leaveOut: [...list.filter((entry) => entry !== who), who] }, `We never write to ${who}`);
  };
  return (
    <SidePanel
      title="People who asked to be left out"
      footer={
        <Button look="quiet" onClick={closePanel}>
          Close
        </Button>
      }
    >
      <p className="mu">We do not look for them and we never write to them.</p>
      <ul className="ny2 pl0">
        {list.map((who) => (
          <li key={who}>
            <div>
              <b>{who.split(", ")[0]}</b>
              <small>{who.split(", ")[1] ?? "You added this one"}</small>
            </div>
            <IconButton
              icon="x"
              label={`Take ${who.split(", ")[0]} off this list`}
              tip="Take off this list"
              onClick={() =>
                save(
                  { leaveOut: list.filter((entry) => entry !== who) },
                  `${who.split(", ")[0]} is off the list`,
                )
              }
            />
          </li>
        ))}
        {list.length ? null : <li>Nobody asked yet.</li>}
      </ul>
      <form onSubmit={add}>
        <label className="lbl" htmlFor="leave-out">
          Add a person or an email
        </label>
        <div className="ask">
          <input
            id="leave-out"
            type="text"
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" disabled={!text.trim()}>
            Leave them out
          </Button>
        </div>
      </form>
    </SidePanel>
  );
}
