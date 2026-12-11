"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { personById } from "@/lib/workspace/fixtures";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import { useMessages } from "@/lib/workspace/messages";
import { rankedWarm } from "@/lib/workspace/people-state";
import { useRequests } from "@/lib/workspace/requests";
import type { Person } from "@/lib/workspace/types";

function Option({
  letter,
  title,
  children,
}: {
  letter: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-line-strong p-5">
      <h2 className="font-serif text-lg text-ink">
        <span className="mr-2 text-ink-muted">{letter}</span>
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm text-ink">{children}</div>
    </section>
  );
}

function AskMutual({ person, via, reason }: { person: Person; via: string; reason: string }) {
  const first = person.name.split(" ")[0];
  const [note, setNote] = useState(
    `Hi ${via.split(" ")[0]}, I would like to meet ${person.name}. ${reason} Would you be comfortable introducing us? If not, no problem at all, and please say so freely.`,
  );
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-2 rounded-nest bg-surface-raised p-3">
      <p className="font-sans-semibold">Ask {via} for an introduction</p>
      <p className="text-ink-muted">
        This note is for you to send to {via} yourself. It is easy for them to decline, and {first}{" "}
        is not told.
      </p>
      <Textarea
        aria-label={`Note to ${via}`}
        className="min-h-28"
        value={note}
        onChange={(e) => {
          setCopied(false);
          setNote(e.target.value);
        }}
      />
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          variant="quiet"
          onClick={() => {
            void navigator.clipboard?.writeText(note);
            setCopied(true);
          }}
        >
          Copy note
        </Button>
        {copied ? (
          <span role="status" className="text-success">
            Copied. Inroad sent nothing.
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** The three ways to connect. On the page a sent request goes to Requests; in the drawer it stays put. */
export function IntroduceBody({ id, onSent }: { id: string; onSent?: () => void }) {
  const person = personById(id);
  const router = useRouter();
  const { fullName } = useCurrentUser();
  const { active } = useGoals();
  const { email } = useMessages();
  const { requests, add } = useRequests();
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      />
    );
  }

  const mutuals = rankedWarm(person).filter((p) => p.strength !== "Weak" || p.source !== "public");
  const existing = requests.find((r) => r.fromEmail === email && r.toPersonId === person.id);
  const myText =
    message ||
    `I would like to talk with you about ${active?.text.replace(/\.$/, "").toLowerCase() ?? "my next step"}. ${person.why[0]?.text ?? ""} A short call would help a lot.`;
  const reason = person.why[0]?.text ?? "";

  return (
    <div className="space-y-4">
      <Option letter="A" title="Write directly">
        <p>Write to {person.name} yourself. You review the message before it goes.</p>
        <Button href={`/messages/new?person=${person.id}`} size="sm">
          Write to {person.name.split(" ")[0]}
        </Button>
      </Option>

      <Option letter="B" title="Ask someone you both know">
        {mutuals.length === 0 ? (
          <p className="text-ink-muted">
            We found no one who connects you. Writing directly is the best option for now.
          </p>
        ) : (
          mutuals.map((p) => (
            <AskMutual key={p.viaName} person={person} via={p.viaName} reason={reason} />
          ))
        )}
      </Option>

      <Option letter="C" title="Introduction on Inroad">
        {!person.onInroad ? (
          <p className="text-ink-muted">
            Available only when both of you use Inroad. {person.name.split(" ")[0]} does not yet.
          </p>
        ) : existing || sent ? (
          <div className="space-y-2">
            <p role="status" className="text-success">
              Request sent. We are looking for the right way to reach {person.name.split(" ")[0]}.
            </p>
            <Button href="/contacts/requests" size="sm" variant="quiet">
              See your requests
            </Button>
          </div>
        ) : (
          <>
            <p>
              We ask {person.name.split(" ")[0]} for you. They see only what is shown below, and
              they can accept, decline or say not now. If they decline, you only learn that it did
              not go ahead.
            </p>
            <div className="rounded-nest border border-line p-3">
              <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
                What they will see
              </p>
              <p className="mt-2 font-sans-semibold">{fullName || "You"}</p>
              <p className="text-ink-muted">Why Inroad suggested this</p>
              <p>{reason}</p>
              <p className="mt-2 text-ink-muted">Your message</p>
              <Textarea
                aria-label="Your message to them"
                className="mt-1 min-h-24"
                value={myText}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="sm"
                disabled={!myText.trim()}
                onClick={() => {
                  add({
                    id: `req-${Date.now().toString(36)}`,
                    fromEmail: email,
                    fromName: fullName || "A member",
                    fromHeadline: "Inroad member",
                    topic: `Introduction to ${person.name}`,
                    message: myText,
                    why: person.why[0] ?? { text: person.headline, source: "inferred" },
                    state: "Looking",
                    sentDaysAgo: 0,
                    toPersonId: person.id,
                    toName: person.name,
                  });
                  setSent(true);
                  if (onSent) onSent();
                  else router.push("/contacts/requests");
                }}
              >
                Send request
              </Button>
              <span className="text-xs text-ink-muted">
                <Badge tone="neutral">At most 3 a week</Badge> Strong reasons only.
              </span>
            </div>
          </>
        )}
      </Option>
    </div>
  );
}

export function IntroducePage() {
  const { id } = useParams<{ id: string }>();
  const person = personById(id);
  return (
    <Screen what="the ways to connect">
      <PageTitle
        title={person ? `How to connect with ${person.name}` : "How to connect"}
        sub="Three ways. Pick the one you are comfortable with."
        actions={
          person ? (
            <Button href={`/contacts/${person.id}`} variant="quiet" size="sm">
              Back to {person.name.split(" ")[0]}
            </Button>
          ) : undefined
        }
      />
      <IntroduceBody id={id} />
    </Screen>
  );
}
