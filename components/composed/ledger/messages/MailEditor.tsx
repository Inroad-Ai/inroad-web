"use client";

import { useState } from "react";

import { editText } from "@/lib/ledger/draft-refine";
import type { Draft } from "@/lib/ledger/types";

import { MailHead } from "./MailHead";
import { TextEditor } from "./TextEditor";

interface MailEditorProps {
  draft: Draft;
  signature: string;
  withResume: boolean;
  onSave: (text: string, subject: string) => void;
  onCancel: () => void;
}

/** A first message to type in, with its subject. */
export function MailEditor({ draft, signature, withResume, onSave, onCancel }: MailEditorProps) {
  const [subject, setSubject] = useState(draft.subject);
  return (
    <TextEditor
      text={editText(draft)}
      signature={signature}
      head={
        <MailHead draft={draft} withResume={withResume} subject={subject} onSubject={setSubject} />
      }
      onSave={(text) => onSave(text, subject)}
      onCancel={onCancel}
    />
  );
}
