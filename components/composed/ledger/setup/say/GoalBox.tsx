"use client";

import { useRef } from "react";

import { INFO } from "@/lib/ledger/data";
import { FILE_TYPES } from "@/lib/ledger/setup-checks";
import type { GoalDraft } from "@/lib/ledger/setup-seeds";
import type { PipelineKey } from "@/lib/ledger/types";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { IconButton } from "../../ui/IconButton";

const ANY_GOAL =
  "For example: find customers for my product, or find me a design internship in Lahore";

interface GoalBoxProps {
  draft: GoalDraft;
  /** The pipeline we would start, and whether the person chose it. */
  pipeline: PipelineKey | null;
  guessed: boolean;
  wrong: boolean;
  blocked: boolean;
  onText: (text: string) => void;
  onFile: (file: File) => void;
  onRemoveFile: () => void;
  onSpeak: () => void;
  onSubmit: () => void;
}

export function GoalBox(props: GoalBoxProps) {
  const { draft, pipeline, guessed, wrong, blocked, onText, onFile, onSubmit } = props;
  const picker = useRef<HTMLInputElement>(null);
  const info = pipeline ? INFO[pipeline] : null;
  const empty = !draft.text.trim() && !draft.file;
  return (
    <div className={`bx ${wrong ? "er" : ""}`}>
      <label className="sr" htmlFor="goal-text">
        What do you want
      </label>
      <textarea
        id="goal-text"
        rows={3}
        placeholder={info && !guessed ? info.placeholder : ANY_GOAL}
        value={draft.text}
        aria-invalid={wrong || undefined}
        onChange={(event) => onText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (!empty && !blocked) onSubmit();
        }}
      />
      {draft.file ? (
        <div className="fl">
          <Icon name="file" size={16} />
          <b>{draft.file.name}</b>
          <small>{draft.file.note}</small>
          <IconButton icon="x" size={15} label="Remove file" onClick={props.onRemoveFile} />
        </div>
      ) : null}
      <input
        ref={picker}
        id="goal-file"
        type="file"
        hidden
        accept={FILE_TYPES}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
      <div className="bb">
        <IconButton icon="mic" label="Say it instead" className="sq" onClick={props.onSpeak} />
        <Button icon="file" onClick={() => picker.current?.click()}>
          {pipeline === "job" ? "Add your resume" : "Add a file"}
        </Button>
        {info && guessed ? (
          <span className="det">
            Looks like <b>{info.name}</b>
          </span>
        ) : null}
        <span className="gx" />
        <Button look="primary" disabled={empty || blocked} onClick={onSubmit}>
          {info ? info.go : "Show me results"}
        </Button>
      </div>
    </div>
  );
}
