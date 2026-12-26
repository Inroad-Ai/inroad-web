import Link from "next/link";

import { FAQ } from "@/lib/landing/landing-copy";

import { Reveal } from "./Reveal";

export function Faq() {
  return (
    <section id="faq" className="lp-section bg-paper">
      <div className="lp-wrap grid gap-10 lg:grid-cols-5">
        <Reveal className="lg:col-span-2">
          <p className="lp-pill">FAQ</p>
          <h2 className="lp-h2 mt-4">
            Questions, <em>answered.</em>
          </h2>
          <p className="mt-4 max-w-sm text-base text-ink-muted">
            The short version: it does the research and the first draft, and you decide what goes
            out.
          </p>
          <div className="lp-card mt-6 max-w-xs p-4">
            <p className="text-sm font-sans-semibold">Still deciding?</p>
            <p className="text-sm text-ink-muted">Try it on one company first.</p>
            <Link href="/signup" className="lp-btn lp-btn-blue mt-3 w-full">
              Start free
            </Link>
          </div>
        </Reveal>
        <div className="lp-faq grid content-start gap-3 lg:col-span-3">
          {FAQ.map((item, index) => (
            <details key={item.q} name="lp-faq" open={index === 0} className="rounded-card bg-mist">
              <summary className="flex items-center justify-between gap-4 rounded-card p-5 text-base font-sans-semibold">
                {item.q}
                <span className="lp-plus shrink-0 text-accent transition-transform duration-fast">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </span>
              </summary>
              <p className="px-5 pb-5 text-sm text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
