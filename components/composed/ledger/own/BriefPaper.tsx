"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  alsoFound,
  BRIEF_META,
  changeBrief,
  CHARGE_TITLE,
  MANAGER_LINE,
  quoteFrom,
  removeNote,
} from "@/lib/ledger/own-brief";
import type { Brief } from "@/lib/ledger/own-brief";
import { LIN_WEI_RISK } from "@/lib/ledger/own-drafts";
import { messageHref } from "@/lib/ledger/own-links";
import { MARKET, PER_PATIENT, PER_PATIENT_MONTHS } from "@/lib/ledger/own-market";
import { addDraft } from "@/lib/ledger/own-work";
import { showToast } from "@/lib/ledger/ui-store";

import { useFirstDay } from "../shell/use-first-day";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

import { BriefText } from "./BriefText";
import { RunLine } from "./RunLine";
import { TrendChart } from "./TrendChart";

interface BriefPaperProps {
  brief: Brief;
  /** Whether the person asked to use the name under the quote. */
  asked: boolean;
  writing: { part: "risk" | "next"; text: string } | null;
  onWrite: (part: "risk" | "next") => void;
  onStop: () => void;
}

type Editable = "title" | "text" | "quote" | "risk" | "next";

/** The brief itself. Every text can be changed where it stands. */
export function BriefPaper({ brief, asked, writing, onWrite, onStop }: BriefPaperProps) {
  const router = useRouter();
  const { fresh } = useFirstDay();
  const [editing, setEditing] = useState<Editable | "">("");
  const found = alsoFound(brief);
  const text = (part: Editable, label: string) => ({
    label,
    value: brief[part],
    editing: editing === part,
    onEdit: () => setEditing(part),
    onCancel: () => setEditing(""),
    onSave: (value: string) => {
      setEditing("");
      showToast("Saved in your brief", changeBrief({ [part]: value }));
    },
  });
  const askLinWei = () => {
    addDraft("map", LIN_WEI_RISK);
    router.push(messageHref("map", LIN_WEI_RISK.id));
  };
  return (
    <article className="pap bf">
      <small>{BRIEF_META.small}</small>
      <BriefText id="answer" as="h3" {...text("title", "The title")} />
      {brief.forManager ? <p className="bfm">{MANAGER_LINE}</p> : null}
      <BriefText id="charge" as="p" {...text("text", "The answer")} />
      <div className="br" id="brief-grew" tabIndex={-1}>
        {MARKET.map((part, index) => (
          <div key={part.name}>
            <span>{part.name}</span>
            <em
              style={{ width: `${(part.companies / 14) * 52}%` }}
              className={index ? "" : "f"}
              data-tip={`${part.name}: ${part.companies} new companies`}
            />
            <b>{part.companies}</b>
          </div>
        ))}
      </div>
      {brief.shorter ? null : <p className="fn">{BRIEF_META.barsNote}</p>}
      {brief.chart ? (
        <div className="bfc">
          <b>{CHARGE_TITLE}</b>
          <TrendChart
            title="Companies that charge for each patient"
            values={PER_PATIENT}
            labels={PER_PATIENT_MONTHS}
            ends={["Aug", "Jan"]}
            unit="companies"
            height={120}
          />
        </div>
      ) : null}
      {brief.quote ? (
        <blockquote>
          <BriefText id="say" as="q" {...text("quote", "The quote")} />
          <small>{quoteFrom(asked)}</small>
        </blockquote>
      ) : null}
      {brief.risk ? (
        <>
          <h3 className="bfh">What could go wrong</h3>
          <BriefText id="risk" as="p" {...text("risk", "What could go wrong")} />
        </>
      ) : (
        <div className="gap" id="brief-risk" tabIndex={-1}>
          <b>What could go wrong</b>
          <p>Nobody has told you this yet.{fresh ? "" : " Three people on your list could."}</p>
          {writing?.part === "risk" ? (
            <RunLine text={writing.text} detail="" onStop={onStop} />
          ) : (
            <div className="rw">
              {fresh ? null : (
                <Button small look="primary" icon="chat" onClick={askLinWei}>
                  Ask Dr Lin Wei
                </Button>
              )}
              <Button small onClick={() => onWrite("risk")}>
                Write what we know
              </Button>
            </div>
          )}
        </div>
      )}
      {writing?.part === "next" ? <RunLine text={writing.text} detail="" onStop={onStop} /> : null}
      {brief.next ? (
        <>
          <h3 className="bfh">What we do next</h3>
          <BriefText id="next" as="p" {...text("next", "What we do next")} />
        </>
      ) : null}
      {found.length ? (
        <div id="brief-notes" tabIndex={-1}>
          <h3 className="bfh">Also found</h3>
          <ul className="bfn">
            {found.map((note) => (
              <li key={note.id}>
                <span>
                  {note.text} <small>{note.source}</small>
                </span>
                <IconButton
                  icon="x"
                  size={14}
                  label={`Take out: ${note.text}`}
                  tip="Take it out"
                  onClick={() => showToast("Taken out of your brief", removeNote(note.id))}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
