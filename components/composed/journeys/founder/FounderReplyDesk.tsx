"use client";

import { useState, type FormEvent } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import type { FounderContact } from "@/lib/api-client/client";
import { writeFounderReply, type FounderReply } from "@/lib/api-client/founder-replies";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { firstName, MAX_WISH } from "@/lib/data/conversations";
import { replyError, replySubtitle, replyTitle } from "@/lib/founder/reply";

import { FounderReplyAside } from "./FounderReplyAside";
import { FounderReplyLetter } from "./FounderReplyLetter";
import { FounderReplyPaste } from "./FounderReplyPaste";
import { FounderScheduledReply } from "./FounderScheduledReply";

/** What they said on the left, the reply on the right. Nothing is saved or sent
 * until the founder says so. */
export function FounderReplyDesk({ goalId, contact }: { goalId: string; contact: FounderContact }) {
  const [theirs, setTheirs] = useState("");
  const [wish, setWish] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [reply, setReply] = useState<FounderReply | null>(null);
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function write(event: FormEvent) {
    event.preventDefault();
    const words = theirs.trim();
    if (!words) return;
    setBusy(true);
    setError(null);
    try {
      const next = await writeFounderReply(
        goalId,
        contact.person_id,
        { their_message: words, wish: wish.trim() || null, current_reply: text || null },
        await requireAccessToken(),
      );
      setReply(next);
      setText(next.text);
      setAsked(words);
      setWish("");
      setPicked(null);
    } catch (caught) {
      setError(replyError(caught));
    } finally {
      setBusy(false);
    }
  }

  /** Their words changed, so the reply to the old ones goes. */
  function changeTheirs() {
    setAsked(null);
    setReply(null);
    setText("");
  }

  const first = firstName(contact.name);
  return (
    <>
      <PageHeader
        title={contact.name}
        actions={
          <>
            <Button href="/messages" variant="quiet" size="sm" className="max-sm:h-11">
              Back
            </Button>
            <Button
              href={`/contacts/${contact.person_id}`}
              variant="quiet"
              size="sm"
              className="max-sm:h-11"
            >
              See the whole story
            </Button>
          </>
        }
      />
      <div className="mb-5 flex items-center gap-3" role="status">
        <Avatar name={contact.name} />
        <div className="min-w-0">
          <h2 className="break-words text-xl font-sans-semibold text-ink">
            {replyTitle(first, reply?.headline ?? null, contact.status === "replied")}
          </h2>
          <p className="break-words text-sm text-ink-muted">
            {replySubtitle(contact.title, contact.customer.name, contact.subject)}
          </p>
        </div>
      </div>
      <div className="mb-5 empty:hidden">
        <FounderScheduledReply goalId={goalId} personId={contact.person_id} />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-reply xl:gap-10">
        <FounderReplyAside
          contact={contact}
          theirs={asked}
          reply={reply}
          picked={picked}
          onPick={setPicked}
          onChangeTheirs={changeTheirs}
        />
        <div className={`grid min-w-0 gap-4 ${reply ? "max-xl:order-first" : ""}`}>
          {reply ? (
            <>
              <FounderReplyLetter
                goalId={goalId}
                contact={contact}
                reply={reply}
                text={text}
                onChange={setText}
                picked={picked}
                onPick={setPicked}
              />
              <form
                className="flex items-center gap-2 rounded-card border border-line-control bg-paper p-1.5 pl-3 focus-within:border-accent"
                onSubmit={write}
              >
                <label htmlFor="founder-reply-change" className="sr-only">
                  Say what to change
                </label>
                <input
                  id="founder-reply-change"
                  maxLength={MAX_WISH}
                  value={wish}
                  placeholder="Say what to change, for example: make it shorter"
                  onChange={(event) => setWish(event.target.value)}
                  className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink"
                />
                <Button
                  type="submit"
                  variant="quiet"
                  loading={busy}
                  disabled={!wish.trim()}
                  className="max-sm:h-11"
                >
                  Change it
                </Button>
              </form>
            </>
          ) : (
            <FounderReplyPaste
              name={first}
              theirs={theirs}
              wish={wish}
              busy={busy}
              onTheirs={setTheirs}
              onWish={setWish}
              onSubmit={write}
            />
          )}
          {error ? <Notice boxed>{error}</Notice> : null}
        </div>
      </div>
    </>
  );
}
