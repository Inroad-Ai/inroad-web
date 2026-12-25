"use client";

import { useRouter } from "next/navigation";

import { NORA_QUOTE } from "@/lib/ledger/own-drafts";
import { copyText, downloadText } from "@/lib/ledger/own-files";
import { messageHref } from "@/lib/ledger/own-links";
import {
  OWN_FIXES,
  ASSISTANT_FILE,
  helperNote,
  siteAddress,
  siteStore,
} from "@/lib/ledger/own-site";
import type { SiteFix } from "@/lib/ledger/own-site";
import { addDraft } from "@/lib/ledger/own-work";
import { showToast } from "@/lib/ledger/ui-store";

import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

interface SiteFixesProps {
  fixes: SiteFix[];
  fresh: boolean;
  own: boolean;
  open: string | null;
  done: string[];
  onPick: (id: string | null) => void;
}

/** The four things to fix. One is open at a time and shows the words to use. */
export function SiteFixes({ fixes: all, fresh, own, open, done, onPick }: SiteFixesProps) {
  const router = useRouter();
  // On the first day nobody has said anything yet that a buyer could read.
  const fixes = fresh
    ? all.map((fix) =>
        fix.id === "customer"
          ? (OWN_FIXES[0] ?? fix)
          : { ...fix, why: fix.why.replace(" Three did this month.", "") },
      )
    : all;
  const main = async (fix: SiteFix) => {
    if (fix.id === "customer" && !fresh) {
      addDraft("find", NORA_QUOTE);
      router.push(messageHref("find", NORA_QUOTE.id));
      return;
    }
    if (fix.id === "assistants") {
      downloadText("llms.txt", ASSISTANT_FILE);
      showToast("Saved llms.txt to your downloads. Put it on your website");
      return;
    }
    const copied = await copyText(fix.text);
    showToast(copied ? "Copied. Paste it on your website" : "Your browser did not let us copy");
  };
  const share = async (fix: SiteFix) => {
    const copied = await copyText(helperNote(fix, siteAddress(siteStore.get())));
    showToast(
      copied
        ? "Copied a note with all they need. Paste it to them"
        : "Your browser did not let us copy",
    );
  };
  const mark = (fix: SiteFix) => {
    const before = siteStore.get();
    const has = before.done.includes(fix.id);
    siteStore.set({
      ...before,
      done: has ? before.done.filter((id) => id !== fix.id) : [...before.done, fix.id],
    });
    showToast(has ? `${fix.title} is open again` : `${fix.title}: marked as done`, () =>
      siteStore.set(before),
    );
  };
  const left = fixes.filter((fix) => !done.includes(fix.id)).length;
  return (
    <div className="fxs">
      <div className="sh1">
        <h2>
          {left
            ? "Fix these first"
            : fixes.length === 4
              ? "All four are fixed"
              : "All three are fixed"}
        </h2>
        <span className="gx" />
        <AskMenu id="site" label="Ask why" about="Website report" />
      </div>
      {fixes.map((fix) => {
        const on = open === fix.id;
        const has = done.includes(fix.id);
        return (
          <div key={fix.id} className={`fxi ${on ? "on" : ""} ${has ? "ok" : ""}`}>
            <button type="button" aria-expanded={on} onClick={() => onPick(on ? null : fix.id)}>
              <u className="pin">{has ? <Icon name="check" size={13} /> : fix.pin}</u>
              <span>
                <b>{fix.title}</b>
                <small>{has ? "Done" : fix.where}</small>
              </span>
              <Icon name={on ? "up" : "down"} size={15} />
            </button>
            {on ? (
              <div className="fxb">
                <p>{fix.why}</p>
                <div className="nwl">
                  {fix.text} {fix.from}
                </div>
                <div className="rw">
                  <Button small look="primary" onClick={() => void main(fix)}>
                    {fix.button}
                  </Button>
                  <Button small onClick={() => void share(fix)}>
                    Someone else will do it
                  </Button>
                  <Button
                    small
                    look="quiet"
                    icon={has ? "undo" : "check"}
                    onClick={() => mark(fix)}
                  >
                    {has ? "Not done yet" : "It is on my website"}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
      {own ? null : (
        <p className="fn">
          <Icon name="check" size={14} /> Already good: the first line says what you do, and the
          price is easy to find.
        </p>
      )}
    </div>
  );
}
