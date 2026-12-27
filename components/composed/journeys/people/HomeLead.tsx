import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { leadWords, type Need } from "@/lib/data/meet-home";
import { titleLine } from "@/lib/data/meet-list";

/** The one thing that matters most, with their words or the reason. `message` is the
 * written message or answer to show beside it, when there is one. */
export function HomeLead({
  need,
  message,
  reach = null,
}: {
  need: Need;
  message: { note: string; text: string } | null;
  /** How to get an email, for someone who has none. */
  reach?: ReactNode;
}) {
  const { tag, title, quote } = leadWords(need);
  return (
    <section
      className={`grid grid-cols-1 min-w-0 overflow-hidden rounded-card border border-accent-line shadow-card ${message ? "md:grid-cols-lead" : ""}`}
    >
      <div className="min-w-0 p-5">
        <p className="flex items-center gap-2 text-sm font-sans-semibold text-accent-hover">
          <Ic n="mail" size="s" />
          {tag}
        </p>
        <h2 className="mt-2 break-words text-xl font-sans-semibold text-ink">{title}</h2>
        {quote ? (
          <blockquote className="mt-3 line-clamp-5 break-words border-l-4 border-accent-line pl-3 text-ink-muted">
            {quote}
          </blockquote>
        ) : null}
        <div className="mt-3 flex items-center gap-2 text-sm">
          <Avatar name={need.person.name} size="sm" />
          <p className="min-w-0 truncate">
            <b className="text-ink">{need.person.name}</b>
            <span className="text-ink-muted">
              {titleLine(need.person) ? `, ${titleLine(need.person)}` : ""}
            </span>
          </p>
        </div>
        {reach ? <div className="mt-4">{reach}</div> : null}
        <Button
          href={need.href}
          variant={reach ? "quiet" : "primary"}
          className={`mt-4 max-sm:h-11 ${reach ? "border-solid" : ""}`}
        >
          {need.button}
        </Button>
      </div>
      {message ? (
        <div className="min-w-0 border-accent-line bg-accent-subtle p-5 max-md:border-t md:border-l">
          <p className="text-sm text-accent-hover">{message.note}</p>
          <p className="mt-2 line-clamp-6 whitespace-pre-line break-words rounded-card bg-surface p-4 text-sm text-ink shadow-card">
            {message.text}
          </p>
        </div>
      ) : null}
    </section>
  );
}
