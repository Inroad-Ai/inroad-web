"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { notBuilt, type CallPerson } from "@/lib/api-client/meet-calls-pending";
import { removeAnswer, saveAnswer } from "@/lib/data/call-actions";
import { callTime, firstName, MAX_WISH } from "@/lib/data/conversations";
import { usableEmail } from "@/lib/data/email-rule";
import { actionError, reloadPeople, replyTo } from "@/lib/data/meet-people";
import { useMessages } from "@/lib/workspace/messages";

import { MessageCard } from "./MessageCard";
import { RemoveAnswer } from "./RemoveAnswer";
import { ReplyBasis } from "./ReplyBasis";
import { ReplyEmpty } from "./ReplyEmpty";
import { ReplyLetter } from "./ReplyLetter";
import { ReplyPaste } from "./ReplyPaste";

const ago = (days: number) =>
  days === 0 ? "Today" : days === 1 ? "1 day ago" : `${days} days ago`;

/** Their words and her message on the left, her answer on the right. Nothing is
 * sent here. */
export function ReplyHelper({
  person,
  goalId,
  children,
}: {
  person: CallPerson;
  goalId: string;
  /** Sits under the answer. */
  children?: ReactNode;
}) {
  const { byPerson, senderName } = useMessages();
  const thread = byPerson(person.id);
  const saved = person.answer;
  // Absent means the API does not keep answers yet.
  const [hidden, setHidden] = useState(false);
  const keeps = saved !== undefined && !hidden;
  const [theirs, setTheirs] = useState(saved?.their_text ?? "");
  const [wish, setWish] = useState("");
  const [asked, setAsked] = useState<{ theirs: string; wish: string } | null>(
    saved?.their_text ? { theirs: saved.their_text, wish: "" } : null,
  );
  const [reply, setReply] = useState(saved?.draft ?? "");
  const [kept, setKept] = useState(saved?.draft ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await work();
    } catch (caught) {
      if (notBuilt(caught)) setHidden(true);
      else setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function write() {
    const words = theirs.trim();
    if (!words) return;
    await run(async () => {
      const text = await replyTo(goalId, person.id, words, wish.trim());
      setReply(text);
      setKept(text);
      setAsked({ theirs: words, wish: wish.trim() });
      if (keeps) reloadPeople(goalId);
    });
  }

  const keepWords = () =>
    run(async () => {
      await saveAnswer(goalId, person.id, { their_text: theirs.trim() });
      setAsked({ theirs: theirs.trim(), wish: "" });
    });

  const keepDraft = () => {
    if (!keeps || reply === kept) return;
    void run(async () => {
      await saveAnswer(goalId, person.id, { draft: reply });
      setKept(reply);
      setNote("Saved.");
    });
  };

  const remove = () =>
    run(async () => {
      await removeAnswer(goalId, person.id);
      setTheirs("");
      setReply("");
      setKept("");
      setAsked(null);
    });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void write();
  };
  const first = firstName(person.name);
  const booked = person.meeting?.status === "planned" ? person.meeting : null;
  const basis = asked
    ? [
        { title: "Their words", detail: "What you pasted" },
        { title: "What we know about you", detail: "From your profile and why you want to meet" },
        ...(booked ? [{ title: "Your call", detail: callTime(booked.starts_at) }] : []),
        ...(asked.wish ? [{ title: "What you asked for", detail: asked.wish }] : []),
      ]
    : [];

  return (
    <div className="grid items-start gap-6 xl:grid-cols-reply xl:gap-10">
      <div className="grid min-w-0 gap-5">
        <ul className="grid gap-2">
          {thread?.asSent.map((sent, i) => (
            <MessageCard key={i} from={senderName || "You"} mine when={ago(sent.daysAgo)}>
              {sent.body}
            </MessageCard>
          ))}
          {asked ? (
            <MessageCard
              from={person.name}
              action={
                <Button type="button" size="xs" variant="ghost" onClick={() => setAsked(null)}>
                  Change
                </Button>
              }
            >
              {asked.theirs}
            </MessageCard>
          ) : null}
        </ul>
        {keeps && saved ? <RemoveAnswer busy={busy} onRemove={() => void remove()} /> : null}
        {asked ? (
          <ReplyBasis items={basis} />
        ) : (
          <ReplyPaste
            name={first}
            theirs={theirs}
            wish={wish}
            busy={busy}
            again={Boolean(reply)}
            onTheirs={setTheirs}
            onWish={setWish}
            onSubmit={submit}
            onKeep={keeps ? () => void keepWords() : undefined}
          />
        )}
      </div>
      <div className={`grid min-w-0 gap-4 ${reply ? "max-xl:order-first" : ""}`}>
        {reply ? (
          <>
            <ReplyLetter
              name={person.name}
              email={usableEmail(person)}
              thread={thread?.gmailThreadId}
              text={reply}
              onChange={setReply}
              onDone={keepDraft}
            />
            <form
              className="flex items-center gap-2 rounded-card border border-line-control bg-paper p-1.5 pl-3 focus-within:border-accent"
              onSubmit={submit}
            >
              <label htmlFor="reply-change" className="sr-only">
                Say what to change
              </label>
              <input
                id="reply-change"
                maxLength={MAX_WISH}
                value={wish}
                placeholder="Say what to change"
                onChange={(event) => setWish(event.target.value)}
                className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink"
              />
              <Button
                type="submit"
                variant="quiet"
                loading={busy}
                disabled={!theirs.trim()}
                className="border-solid max-sm:h-11"
              >
                Change it
              </Button>
            </form>
          </>
        ) : (
          <ReplyEmpty name={person.name}>
            {asked ? (
              <Button
                type="button"
                className="max-sm:h-11"
                loading={busy}
                onClick={() => void write()}
              >
                Write my answer
              </Button>
            ) : null}
          </ReplyEmpty>
        )}
        {error ? <Notice boxed>{error}</Notice> : null}
        {note ? <Notice tone="neutral">{note}</Notice> : null}
        {children}
      </div>
    </div>
  );
}
