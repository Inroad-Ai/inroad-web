"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";

import type { LetterContext } from "@/components/composed/journeys/messages/LiveDraftEditor";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { linesOf, marksFor } from "@/lib/data/meet-message";
import { withFact, type EmailProof } from "@/lib/founder/emails";

import { PROOF_TAG } from "./EmailProofs";

/** How the letter points at the proofs shown beside it. */
export interface LetterMarks {
  proofs: EmailProof[];
  selected: string | null;
  onSelect: (id: string) => void;
  /** Tells which proofs the text on screen uses. */
  onUsed: (ids: string) => void;
  /** Filled with the way to add a found fact to this text. */
  add: RefObject<((quote: string) => void) | null>;
  onCanAdd: (can: boolean) => void;
}

/** One email as a letter: who it goes to, the subject, the text and what to do. */
export function FounderLetter({
  context,
  head,
  marks,
  footer,
}: {
  context: LetterContext;
  head: ReactNode;
  marks?: LetterMarks;
  footer: (edit: { editing: boolean; toggle: () => void }) => ReactNode;
}) {
  const { draft, subject, body, holding, blocked, setNote } = context;
  const [editing, setEditing] = useState(false);
  const locked = Boolean(draft.sentAt) || holding;
  const lines = linesOf(body);
  const tagged = (marks?.proofs ?? []).filter((proof) => proof.tag);
  const uses = marksFor(lines, tagged);
  const used = [...new Set(uses.flat())].join(" ");
  const onUsed = marks?.onUsed;
  useEffect(() => onUsed?.(used), [used, onUsed]);

  const editable = editing && !locked;

  const canAdd = !locked && !blocked && body.trim() !== "";
  const add = marks?.add;
  const onCanAdd = marks?.onCanAdd;
  useEffect(() => {
    if (!add) return;
    add.current = canAdd
      ? (quote) => {
          setNote(null);
          context.setBody(withFact(body, quote));
        }
      : null;
    return () => {
      add.current = null;
    };
  });
  useEffect(() => onCanAdd?.(canAdd), [canAdd, onCanAdd]);

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface shadow-sm">
      <div className="border-b border-line px-4 py-4 sm:px-5">{head}</div>

      {editable ? (
        <div className="grid gap-3 px-4 py-4 sm:px-5">
          <Field label="Subject" htmlFor="msg-subject">
            <Input
              id="msg-subject"
              value={subject}
              onChange={(e) => context.setSubject(e.target.value)}
            />
          </Field>
          <Field label="Message" htmlFor="msg-body">
            <Textarea
              id="msg-body"
              className="min-h-64"
              value={body}
              onChange={(e) => {
                setNote(null);
                context.setBody(e.target.value);
              }}
            />
          </Field>
        </div>
      ) : (
        <>
          <div className="flex gap-3 border-b border-line px-4 py-3 text-sm sm:px-5">
            <span className="w-16 shrink-0 text-ink-muted">Subject</span>
            <b className="min-w-0 break-words text-ink">{subject}</b>
          </div>
          <div className="grid gap-2 px-2 py-4 text-sm sm:px-3 text-ink">
            {lines.map((line, index) => {
              const ids = uses[index] ?? [];
              if (ids.length === 0) {
                return (
                  <p key={index} className="break-words px-2 py-1">
                    {line}
                  </p>
                );
              }
              const on = ids.includes(marks?.selected ?? "");
              return (
                <button
                  key={index}
                  type="button"
                  aria-pressed={on}
                  data-uses={ids.join(" ")}
                  onClick={() => marks?.onSelect(ids[0] ?? "")}
                  className={`w-full break-words rounded-sm px-2 py-1.5 text-left ${
                    on ? "bg-accent-subtle" : "hover:bg-surface-raised"
                  }`}
                >
                  {line}{" "}
                  {ids.map((id) => (
                    <span key={id} className={`ml-1 ${PROOF_TAG}`}>
                      {tagged.find((proof) => proof.id === id)?.tag}
                    </span>
                  ))}
                </button>
              );
            })}
          </div>
        </>
      )}

      {blocked ? null : (
        <div className="border-t border-line px-4 py-4 sm:px-5">
          {footer({ editing, toggle: () => setEditing((on) => !on) })}
        </div>
      )}
    </div>
  );
}
