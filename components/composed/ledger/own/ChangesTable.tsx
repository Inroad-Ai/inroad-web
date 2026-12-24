"use client";

import { addNote, briefStore, inBrief, removeNote } from "@/lib/ledger/own-brief";
import { changeAsFact, markRead } from "@/lib/ledger/own-changes";
import type { MarketChange } from "@/lib/ledger/own-changes";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { ItemMark } from "../ui/ItemMark";

/** Before and after, one row for each change. Unread rows have a dot. */
export function ChangesTable({ changes, read }: { changes: MarketChange[]; read: string[] }) {
  const { items } = useWork();
  const brief = useStore(briefStore);
  const open = (change: MarketChange) => {
    markRead([change.id]);
    const item = items.find((entry) => entry.name === change.company);
    if (item) openPanel("item", String(item.index));
  };
  const toggle = (change: MarketChange) => {
    if (inBrief(brief, change.id)) {
      showToast("Taken out of your brief", removeNote(change.id));
      return;
    }
    markRead([change.id]);
    const undo = addNote({ id: change.id, text: changeAsFact(change), source: change.where });
    showToast("In your brief, with the link", undo);
  };
  if (!changes.length) return <p className="mu">Nothing of this kind changed.</p>;
  return (
    <table className="t2 chg">
      <thead>
        <tr>
          <th>Company</th>
          <th>What</th>
          <th>Before</th>
          <th>Now</th>
          <th>Where</th>
          <th aria-label="Brief" />
        </tr>
      </thead>
      <tbody>
        {changes.map((change) => {
          const fresh = !read.includes(change.id);
          const has = inBrief(brief, change.id);
          return (
            <tr key={change.id}>
              <td>
                <button type="button" className="f1 chb" onClick={() => open(change)}>
                  <ItemMark name={change.company} size={24} />
                  <span>
                    <b>
                      {change.company}
                      {fresh ? <i className="nd" role="img" aria-label="Not read yet" /> : null}
                    </b>
                    <small>{change.when}</small>
                  </span>
                </button>
              </td>
              <td>{change.what}</td>
              <td>
                <del>{change.before}</del>
              </td>
              <td>
                <ins>{change.now}</ins>
              </td>
              <td className="mu">
                <button
                  type="button"
                  className="lks"
                  onClick={() => {
                    markRead([change.id]);
                    openPanel("src", `${change.where}|${change.company}|${change.now}`);
                  }}
                >
                  {change.where}
                </button>
              </td>
              <td>
                <Button small icon={has ? "check" : undefined} onClick={() => toggle(change)}>
                  {has ? "In your brief" : "Add to brief"}
                </Button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
