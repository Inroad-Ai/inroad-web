"use client";

import { useRef, useState } from "react";

import { readMore } from "@/lib/ledger/list-more";
import { startSearch } from "@/lib/ledger/list-search";
import type { PipelineKey } from "@/lib/ledger/types";

import { SayButton } from "../daily/SayButton";
import { usePipeline } from "../shell/PipelineContext";
import { BoneRows } from "../ui/Bone";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Mark } from "../ui/Mark";

interface EmptyCopy {
  title: string;
  text: string;
  example: string;
  said: string;
  button: string;
  ideas: string[];
}

const COPY: Record<PipelineKey, EmptyCopy> = {
  find: {
    title: "No company yet",
    text: "Tell us one company you would love to have. We look for more like it.",
    example: "For example: Larkspur Hotels",
    said: "Larkspur Hotels",
    button: "Find companies like it",
    ideas: ["Hotels with a chat", "Banks that hire for support", "Shops with many refunds"],
  },
  job: {
    title: "No job yet",
    text: "Tell us one job you liked. We look for more like it.",
    example: "Paste a link to a job",
    said: "A remote product design internship",
    button: "Find jobs like it",
    ideas: ["Remote design internships", "Paid, in Lahore", "Closing this month"],
  },
  meet: {
    title: "Nobody yet",
    text: "Tell us one person you admire. We look for more like them.",
    example: "A name or a link",
    said: "Hana Yousaf",
    button: "Find people like them",
    ideas: ["Founders from Karachi", "People who spoke this year", "Data people in climate"],
  },
  map: {
    title: "No company yet",
    text: "Tell us one company you know. We build the list around it.",
    example: "For example: Clearwell Clinics",
    said: "Clearwell Clinics",
    button: "Build my list",
    ideas: ["Newest companies", "Who raised money", "Who changed prices"],
  },
};

/** The first question of an empty list. The answer starts a real search. */
export function ListEmpty({ onStart }: { onStart: () => void }) {
  const { pipeline } = usePipeline();
  const copy = COPY[pipeline];
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const start = (words: string) => {
    startSearch(pipeline, readMore(pipeline, [], words));
    onStart();
  };
  return (
    <div className="emp">
      <div>
        <Mark size={44} />
        <h2 className="big">{copy.title}</h2>
        <p className="ld">{copy.text}</p>
        <form
          className="ask"
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim()) start(text);
            else field.current?.focus();
          }}
        >
          <input
            ref={field}
            type="text"
            aria-label={copy.text}
            placeholder={copy.example}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <SayButton sample={copy.said} onText={setText} />
          <Button look="primary" type="submit">
            {copy.button}
          </Button>
        </form>
        <div className="cks">
          {copy.ideas.map((idea) => (
            <button key={idea} type="button" className="ck" onClick={() => start(idea)}>
              <Icon name="search" size={14} />
              {idea}
            </button>
          ))}
        </div>
      </div>
      <section className="bxs ghx" aria-hidden="true">
        <small>It will look like this</small>
        <BoneRows rows={6} />
      </section>
    </div>
  );
}
