import Link from "next/link";

import { FAQ } from "@/lib/landing/landing-copy";

import { LandingIcon } from "./LandingIcon";
import { Reveal } from "./Reveal";

export function Faq() {
  return (
    <section id="faq" className="lp-section">
      <div className="lp-wrap">
        <div className="grid gap-10 border-t border-line pt-5 lg:grid-cols-5">
          <Reveal className="lg:col-span-2">
            <p className="lp-eyebrow">
              <b>06</b>
              FAQ
            </p>
            <h2 className="lp-h2 mt-6">
              Questions, <em>answered.</em>
            </h2>
            <p className="lp-lede mt-4">
              The short version: it does the research and the first draft, and you decide what goes
              out.
            </p>
            <div className="lp-card mt-6 p-4 sm:max-w-xs">
              <p className="text-sm font-sans-semibold">Still deciding?</p>
              <p className="text-sm text-ink-muted">Try it on one company first.</p>
              <Link href="/signup" className="lp-btn lp-btn-blue mt-3 w-full">
                Start free
                <LandingIcon n="arrow" className="lp-go" />
              </Link>
            </div>
          </Reveal>
          <div className="lp-faq lg:col-span-3">
            {FAQ.map((item, index) => (
              <details key={item.q} name="lp-faq" open={index === 0}>
                <summary className="flex items-center justify-between gap-4 rounded-chip py-5 text-base font-sans-semibold">
                  {item.q}
                  <span className="lp-plus shrink-0 text-accent transition-transform duration-fast">
                    <LandingIcon n="plus" size="md" />
                  </span>
                </summary>
                <p className="max-w-reading pb-5 pr-10 text-sm text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
