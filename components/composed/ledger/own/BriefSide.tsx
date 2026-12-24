"use client";

import { useState } from "react";

import {
  briefStore,
  BRIEF_META,
  changeBrief,
  readBriefRequest,
  setShorter,
} from "@/lib/ledger/own-brief";
import type { Brief } from "@/lib/ledger/own-brief";
import { copyText } from "@/lib/ledger/own-files";
import { openPanel, showToast } from "@/lib/ledger/ui-store";

import { useListen } from "../ask/use-listen";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Section } from "../ui/Section";

const SOURCES = [
  {
    number: "1",
    name: "Company registers",
    detail: "14 links, read today",
    page: "Company register",
  },
  {
    number: "2",
    name: "14 price pages",
    detail: "9 now, 2 in September",
    page: "Their pricing page",
  },
];

/** Sources, quick changes, and the link once there is one. */
export function BriefSide({ brief }: { brief: Brief }) {
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState("");
  const { state, words, start, stop } = useListen(setTyped);
  const listening = state === "listening";
  const quick = [
    { name: "Shorter", on: brief.shorter, run: () => setShorter(!brief.shorter) },
    {
      name: "For my manager",
      on: brief.forManager,
      run: () => changeBrief({ forManager: !brief.forManager }),
    },
    { name: "Add a chart", on: brief.chart, run: () => changeBrief({ chart: !brief.chart }) },
  ];
  const send = () => {
    if (!typed.trim()) return;
    const { part, said } = readBriefRequest(briefStore.get(), typed);
    if (!part) {
      setAnswer(said);
      return;
    }
    setAnswer("");
    setTyped("");
    showToast(said, changeBrief(part));
  };
  const copy = async () =>
    showToast(
      (await copyText(BRIEF_META.link)) ? "Link copied" : "Your browser did not let us copy",
    );
  return (
    <aside>
      {brief.shared ? (
        <Section title="Your link is on">
          <p className="lnk">{BRIEF_META.link.replace("https://", "")}</p>
          <p className="fn">
            Anyone with it can read, not change. They always see the newest text.
          </p>
          <div className="rw">
            <Button small icon="copy" onClick={() => void copy()}>
              Copy
            </Button>
            <Button
              small
              onClick={() =>
                showToast("The link is off. Nobody can open it", changeBrief({ shared: false }))
              }
            >
              Turn the link off
            </Button>
          </div>
        </Section>
      ) : null}
      <Section title="Behind each number">
        <ul className="wnt">
          {SOURCES.map((source) => (
            <li key={source.number}>
              <i className="tg">{source.number}</i>
              <span>
                <button type="button" className="lkt" onClick={() => openPanel("src", source.page)}>
                  {source.name}
                </button>
                <small>{source.detail}</small>
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Change this page">
        <div className="cks">
          {quick.map((entry) => (
            <button
              key={entry.name}
              type="button"
              className={`ck ${entry.on ? "on" : ""}`}
              aria-pressed={entry.on}
              onClick={() =>
                showToast(entry.on ? "Changed back" : "Changed. Undo any time", entry.run())
              }
            >
              {entry.name}
            </button>
          ))}
        </div>
        <form
          className="ask"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <label className="sr" htmlFor="brief-change">
            Say what to change
          </label>
          <input
            id="brief-change"
            type="text"
            value={listening ? words : typed}
            placeholder={listening ? "Listening" : "Say what to change"}
            onChange={(event) => setTyped(event.target.value)}
          />
          {typed && !listening ? (
            <IconButton type="submit" icon="send" label="Change it" />
          ) : (
            <IconButton
              icon={listening ? "stop" : "mic"}
              label={listening ? "Stop listening" : "Say it instead"}
              onClick={listening ? stop : start}
            />
          )}
        </form>
        {answer || state === "off" ? (
          <p className="fn" role="status">
            {answer || "We cannot hear you in this browser. Type it instead."}
          </p>
        ) : null}
      </Section>
    </aside>
  );
}
