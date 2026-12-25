"use client";

import { useState } from "react";

import { introStore, introText } from "@/lib/ledger/own-intro";
import type { Intro } from "@/lib/ledger/own-intro";
import { showToast } from "@/lib/ledger/ui-store";

import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

import { EditText } from "./EditText";

/** How it reads in a message, and what is asked and given. */
export function IntroSide({ intro, fresh }: { intro: Intro; fresh: boolean }) {
  const first = useWork().items[0];
  const reader = fresh ? (first?.name.split(" ")[0] ?? "somebody") : "Mei";
  const [editing, setEditing] = useState(false);
  const save = (give: string) => {
    const before = introStore.get();
    introStore.set({ ...before, give });
    setEditing(false);
    showToast("Saved. New messages offer this", () => introStore.set(before));
  };
  return (
    <aside>
      <Section title={`How ${reader} would see it`}>
        <div className="mini">
          <p>Hi {reader},</p>
          <p>{introText({ ...intro, length: 0 })}</p>
          <p className="mu">
            {fresh
              ? "Then the reason why you write to them..."
              : "You said you do not know what to ask your first data person..."}
          </p>
        </div>
      </Section>
      <Section
        title="You ask, you give"
        side={
          editing ? null : (
            <button type="button" className="lk" onClick={() => setEditing(true)}>
              Change
            </button>
          )
        }
      >
        <ul className="wnt">
          <li>
            <Icon name="chat" size={15} />
            <span>
              <b>You ask</b>
              <small>20 minutes, three questions</small>
            </span>
          </li>
          <li>
            <Icon name="hand" size={15} />
            <span>
              <b>You give</b>
              {editing ? null : (
                <small>
                  {intro.give || "Nothing yet. People answer more when you offer something"}
                </small>
              )}
            </span>
          </li>
        </ul>
        {editing ? (
          <EditText
            label="What you can give"
            value={intro.give}
            onSave={save}
            onCancel={() => setEditing(false)}
          />
        ) : null}
      </Section>
      <Section title="What worked">
        <p className="mu">
          {fresh
            ? "Nobody answered yet. You see it here once they do."
            : "People you offered help to all answered. Without an offer, 3 of 6 did."}
        </p>
      </Section>
    </aside>
  );
}
