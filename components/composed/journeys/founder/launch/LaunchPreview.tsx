"use client";

import { Ic } from "@/components/ui/kit";
import { useSiteLook } from "@/lib/data/founder";
import { siteName } from "@/lib/founder/product";

import { SiteCard } from "./SiteCard";

const READ_SITE = {
  icon: "globe",
  title: "We read your website",
  text: "What you sell, the price and who buys it.",
};
/** With no website there is nothing to read, so the first step says what is used instead. */
const USE_ANSWERS = {
  icon: "pen",
  title: "We use your answers",
  text: "The product, what it does and who buys it.",
};
const AFTER = [
  { icon: "flag", title: "We plan your campaigns", text: "One for each kind of customer." },
  { icon: "target", title: "We find competitors", text: "And which companies already use them." },
  { icon: "building", title: "We find companies", text: "Each with a reason to buy now." },
  { icon: "users", title: "We name the people", text: "The founder or the head of the team." },
];

/** Beside the form: the product as its own website shows it, then what happens after the button. */
export function LaunchPreview({
  website,
  hasSite = true,
}: {
  website: string | null;
  /** False when the person is typing their answers, with no website to read. */
  hasSite?: boolean;
}) {
  const look = useSiteLook(website);
  const next = [hasSite ? READ_SITE : USE_ANSWERS, ...AFTER];
  return (
    <aside className="grid gap-4">
      {website ? (
        <SiteCard
          website={website}
          facts={look === null || look === "looking" ? null : (look.facts ?? null)}
          looking={look === "looking"}
          note={
            look !== null && look !== "looking" && look.status === "unreachable"
              ? `${siteName(website)} did not open just now. Check the spelling, or go on and we try again.`
              : null
          }
        />
      ) : null}
      <section className="rounded-card border border-line bg-side p-5">
        <h2 className="text-base font-sans-semibold text-ink">What happens next</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Everything shows here as it is found. You do not have to open another page.
        </p>
        <ol className="mt-4 grid gap-4">
          {next.map((step) => (
            <li key={step.title} className="flex gap-3 text-sm">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm border border-line bg-surface text-accent">
                <Ic n={step.icon} size="s" />
              </span>
              <span className="min-w-0">
                <span className="block font-sans-semibold text-ink">{step.title}</span>
                <span className="block text-ink-muted">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
}
