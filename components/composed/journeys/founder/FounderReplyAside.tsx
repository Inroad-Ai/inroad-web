import { MessageCard } from "@/components/composed/conversation/MessageCard";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import type { FounderContact } from "@/lib/api-client/client";
import type { FounderReply } from "@/lib/api-client/founder-replies";
import { safeHref } from "@/lib/safe-href";

/** The conversation so far, what they want, and what the reply stands on. */
export function FounderReplyAside({
  contact,
  theirs,
  reply,
  picked,
  onPick,
  onChangeTheirs,
}: {
  contact: FounderContact;
  theirs: string | null;
  reply: FounderReply | null;
  picked: string | null;
  onPick: (id: string | null) => void;
  onChangeTheirs: () => void;
}) {
  const sent = contact.sent_at || contact.status === "contacted" || contact.status === "replied";
  return (
    <aside aria-label="The conversation" className="grid min-w-0 gap-5">
      <ul className="grid gap-2">
        {sent && contact.body ? (
          <MessageCard
            from="You"
            mine
            when={contact.sent_at ? new Date(contact.sent_at).toLocaleDateString() : undefined}
          >
            {contact.body}
          </MessageCard>
        ) : null}
        {theirs ? (
          <MessageCard
            from={contact.name}
            action={
              <Button type="button" size="xs" variant="ghost" onClick={onChangeTheirs}>
                Change
              </Button>
            }
          >
            {theirs}
          </MessageCard>
        ) : null}
      </ul>
      {reply && reply.wants.length > 0 ? (
        <section>
          <h2 className="mb-2 text-base font-sans-semibold text-ink">What they want</h2>
          <ul className="grid gap-2">
            {reply.wants.map((want) => (
              <li key={want.ask} className="flex gap-2.5 text-sm">
                <span className={want.answer ? "mt-0.5 text-success" : "mt-0.5 text-ink-muted"}>
                  <Ic n={want.answer ? "check" : "clock"} size="s" />
                </span>
                <span className="min-w-0 break-words">
                  <span className="block font-sans-semibold text-ink">{want.ask}</span>
                  <span className="block text-ink-muted">
                    {want.answer ?? "Your details do not answer this. Add it before you send."}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {reply && reply.basis.length > 0 ? (
        <section>
          <h2 className="mb-2 text-base font-sans-semibold text-ink">Your answer is based on</h2>
          <ul className="grid gap-2">
            {reply.basis.map((fact) => {
              const href = fact.url ? safeHref(fact.url) : null;
              return (
                <li
                  key={fact.id}
                  className={`rounded-card border bg-paper px-3.5 py-2.5 text-sm ${
                    picked === fact.id ? "border-accent" : "border-line-strong"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={picked === fact.id}
                    onClick={() => onPick(picked === fact.id ? null : fact.id)}
                    className="block w-full text-left"
                  >
                    <span className="mr-2 rounded-chip bg-accent/10 px-1.5 text-xs font-sans-semibold text-accent">
                      {fact.id}
                    </span>
                    <span className="font-sans-semibold text-ink">{fact.title}</span>
                    <span className="mt-0.5 block break-words text-ink-muted">{fact.detail}</span>
                  </button>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block min-h-6 text-xs text-accent underline"
                    >
                      Open the page
                    </a>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </aside>
  );
}
