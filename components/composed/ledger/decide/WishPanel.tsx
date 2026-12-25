"use client";

import { useState } from "react";

import { APPS, MAIL_APPS } from "@/lib/ledger/connections-data";
import { askFor, connectionStores, dropWish } from "@/lib/ledger/connections-store";
import { closePanel, openPanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

const IDEAS = ["HubSpot", "Trello", "Airtable", "WhatsApp"];

/** Asks for an app we cannot connect yet. An app we have opens at once. */
export function WishPanel() {
  const { pipeline } = usePipeline();
  const { wishes, links } = useStore(connectionStores.of(pipeline));
  const otherMail = MAIL_APPS.map((app) => app.name).filter((name) => !links[name]);
  const ideas = [...otherMail, ...IDEAS].filter((idea) => !wishes.includes(idea));
  const [text, setText] = useState("");
  const ask = (wish: string) => {
    const name = wish.trim();
    if (!name) return;
    const known = APPS.find((app) => app.name.toLowerCase() === name.toLowerCase());
    if (known) {
      openPanel("app", known.name);
      return;
    }
    setText("");
    showToast(`Your wish for ${name} is saved`, askFor(pipeline, name));
  };
  return (
    <SidePanel
      title="Ask for another one"
      footer={
        <Button look="quiet" onClick={closePanel}>
          Close
        </Button>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(text);
        }}
      >
        <label className="lbl" htmlFor="wish-app">
          Which app do you use?
        </label>
        <div className="ask">
          <input
            id="wish-app"
            type="text"
            autoComplete="off"
            placeholder="For example: HubSpot"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button look="primary" type="submit" disabled={!text.trim()}>
            Ask for it
          </Button>
        </div>
      </form>
      <div className="cks wsh">
        {ideas.map((idea) => (
          <button key={idea} type="button" className="ck" onClick={() => ask(idea)}>
            {idea}
          </button>
        ))}
      </div>
      {wishes.length ? (
        <>
          <h3>You asked for</h3>
          <ul className="ny2 pl0">
            {wishes.map((wish) => (
              <li key={wish}>
                <b>{wish}</b>
                <span className="gx" />
                <IconButton
                  icon="x"
                  label={`Take back your wish for ${wish}`}
                  onClick={() => showToast(`Took back ${wish}`, dropWish(pipeline, wish))}
                />
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </SidePanel>
  );
}
