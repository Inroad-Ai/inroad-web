import { Ic } from "@/components/ui/kit";
import { LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";

export function ProofExample({ pipeline }: { pipeline: LandingPipeline }) {
  const { proof } = LANDING[pipeline];

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8" aria-label="Example">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="grid content-start gap-3">
          <p className="text-sm font-sans-semibold text-ink-muted">We found this</p>
          {proof.cards.map((card, index) => (
            <div
              key={card.title}
              className={`rounded-card bg-paper p-4 ${index === 1 ? "border-2 border-accent" : "border border-line"}`}
            >
              <p className="font-sans-semibold text-ink">{card.title}</p>
              <p className="mt-1 text-sm text-ink">&quot;{card.quote}&quot;</p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
                <Ic n="link" size="xs" />
                {card.source}
              </p>
            </div>
          ))}
        </div>
        <div className="rounded-card border border-line bg-paper p-5 shadow-pop">
          <p className="border-b border-line pb-3 text-sm text-ink-muted">
            To <b className="font-sans-semibold text-ink">{proof.to}</b> {proof.role}
          </p>
          <div className="grid gap-3 py-4 text-sm text-ink">
            {proof.lines.map((line, index) => (
              <p
                key={line}
                className={
                  index === proof.lines.length - 1 ? "rounded-sm bg-accent-subtle px-2 py-1" : ""
                }
              >
                {line}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
            <span className="inline-flex h-9 items-center gap-2 rounded-sm bg-accent px-4 text-sm font-sans-semibold text-on-ink">
              <Ic n="send" size="s" />
              You press send
            </span>
            <span className="text-sm text-ink-muted">Facts show the page they came from</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-ink-muted">
        Example with invented companies and people.
      </p>
    </section>
  );
}
