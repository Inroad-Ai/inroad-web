"use client";

import { useState } from "react";

import {
  allChanges,
  changesHeadline,
  changesStore,
  CHANGE_GROUPS,
  inGroup,
  markRead,
  unreadChanges,
} from "@/lib/ledger/own-changes";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { CheckButton } from "../shell/CheckButton";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { ChangesSide } from "./ChangesSide";
import { ChangesTable } from "./ChangesTable";
import { noteChecked } from "./note-checked";
import { OwnPage } from "./OwnPage";

/** What is different since we last read each page. */
export function ChangesPage({ state }: LedgerPageProps) {
  const seen = useStore(changesStore);
  const [group, setGroup] = useState("All");
  const [older, setOlder] = useState(false);
  const all = allChanges(seen);
  const inThis = all.filter((change) => inGroup(change, group));
  const rows = inThis.filter((change) => older || !change.older);
  const hidden = inThis.length - rows.length;
  const unread = unreadChanges(seen);
  const readAll = () => {
    const undo = markRead(all.map((change) => change.id));
    showToast("All read. New ones show up here first", undo);
  };
  return (
    <OwnPage
      page="changes"
      title="What changed"
      icon="clock"
      tip="We compare each page with the last time we read it"
      state={state}
      actions={
        <>
          {unread ? (
            <Button icon="check" onClick={readAll}>
              Mark all as read
            </Button>
          ) : null}
          <CheckButton onDone={noteChecked} />
        </>
      }
    >
      <div className="hg2">
        <div>
          <div className="hh">
            <div>
              <p className="big">{changesHeadline(all)}</p>
              <p className="ld">
                {seen.checked
                  ? "Three of them now ask for money for each patient or visit."
                  : "All three now ask for money for each patient or visit."}
              </p>
            </div>
          </div>
          <Section
            title="Changes"
            className="tb1"
            side={
              <div className="vws s" role="group" aria-label="Show only">
                {CHANGE_GROUPS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={group === name}
                    onClick={() => setGroup(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            }
          >
            <ChangesTable changes={rows} read={seen.read} />
            {hidden ? (
              <Button small look="quiet" icon="down" onClick={() => setOlder(true)}>
                {`Show ${hidden} older`}
              </Button>
            ) : null}
          </Section>
        </div>
        <ChangesSide people={seen.people} />
      </div>
    </OwnPage>
  );
}
