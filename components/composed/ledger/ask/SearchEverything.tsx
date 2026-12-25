"use client";

import { useState } from "react";

import { allPages } from "@/lib/ledger/actions-list";
import type { RunAction } from "@/lib/ledger/actions-run";
import { chatStore } from "@/lib/ledger/chat";
import { briefStore } from "@/lib/ledger/own-brief";
import { changesStore } from "@/lib/ledger/own-changes";
import { resumeStore } from "@/lib/ledger/own-resume";
import { searchEverything } from "@/lib/ledger/search-index";
import { settingsStores } from "@/lib/ledger/settings-store";
import { forgetSearches, keepSearch, recentSearches } from "@/lib/ledger/search-recent";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

import { CommandBox } from "./CommandBox";
import { CommandRow } from "./CommandRow";
import { useRowKeys } from "./use-row-keys";
import { useRunAction } from "./use-run-action";

const KEYS = [
  { keys: ["/"], does: "opens search" },
  { keys: ["Enter"], does: "open" },
  { keys: ["Esc"], does: "close" },
];

interface Row {
  id: string;
  name: string;
  why: string;
  icon: string;
  mark?: string;
  blue?: boolean;
  open: () => void;
}

export function SearchEverything() {
  const { pipeline } = usePipeline();
  const work = useWork();
  const { chats } = useStore(chatStore(pipeline));
  const changes = useStore(changesStore);
  const resume = useStore(resumeStore);
  const brief = useStore(briefStore);
  const { city } = useStore(settingsStores.of("find"));
  const recent = useStore(recentSearches.of(pipeline));
  const run = useRunAction();
  const [typed, setTyped] = useState("");
  const asked = typed.trim();

  const openWith = (action: RunAction) => () => {
    keepSearch(pipeline, asked);
    run(action);
  };
  const found = searchEverything(pipeline, { work, chats, changes, resume, brief, city }, asked);
  const groups: { title: string; rows: Row[] }[] = asked
    ? [
        ...found.map((group, index) => ({
          title: group.title,
          rows: [
            ...group.rows.map(({ title, action, ...row }) => ({
              ...row,
              name: title,
              open: openWith(action),
            })),
            ...(group.total > group.rows.length && group.rows[0]?.mark
              ? [
                  {
                    id: `all-${index}`,
                    name: `Show all ${group.total} in the list`,
                    why: "",
                    icon: "list",
                    open: openWith({ kind: "find", word: asked }),
                  },
                ]
              : []),
          ],
        })),
        {
          title: found.length ? "" : `Nothing has “${asked}” in it`,
          rows: [
            {
              id: "ask",
              name: `Ask InRoad about “${asked}”`,
              why: "When you do not know the word",
              icon: "chat",
              blue: true,
              open: openWith({ kind: "ask", question: `What do we know about ${asked}?` }),
            },
          ],
        },
      ]
    : [
        {
          title: "You searched before",
          rows: recent.map((word) => ({
            id: `recent-${word}`,
            name: word,
            why: "",
            icon: "clock",
            open: () => setTyped(word),
          })),
        },
        {
          title: "Pages",
          rows: allPages(pipeline)
            .slice(4, 9)
            .map((page) => ({
              id: `page-${page.name}`,
              name: page.name,
              why: page.why,
              icon: page.icon,
              open: openWith(page.action),
            })),
        },
      ].filter((group) => group.rows.length);

  const all = groups.flatMap((group) => group.rows);
  const { active, setActive, list, onKeyDown } = useRowKeys(
    all.length,
    (index) => all[index]?.open(),
    asked,
  );
  return (
    <CommandBox
      name="Search"
      icon="search"
      placeholder="Search everything"
      value={typed}
      onChange={setTyped}
      onKeyDown={onKeyDown}
      active={`cmd-${active}`}
      list={list}
      keys={KEYS}
    >
      {groups.map((group, order) => (
        <div role="group" aria-label={group.title || "Ask"} key={group.title || order}>
          {group.title ? <h3>{group.title}</h3> : null}
          {group.rows.map((row) => {
            const index = all.indexOf(row);
            return (
              <CommandRow
                key={row.id}
                id={`cmd-${index}`}
                name={row.name}
                why={row.why}
                icon={row.icon}
                mark={row.mark}
                blue={row.blue}
                typed={row.blue || row.icon === "list" ? "" : asked}
                on={index === active}
                onPick={row.open}
                onPoint={() => setActive(index)}
              />
            );
          })}
        </div>
      ))}
      {!asked && recent.length ? (
        <button type="button" className="ln cmg" onClick={() => forgetSearches(pipeline)}>
          Forget what I searched
        </button>
      ) : null}
    </CommandBox>
  );
}
