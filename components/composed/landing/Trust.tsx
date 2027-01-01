import { Ic } from "@/components/ui/kit";
import { REPO_URL, TRUST } from "@/lib/landing/landing-copy";

import { LandingIcon } from "./LandingIcon";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Trust() {
  return (
    <section className="lp-section">
      <div className="lp-wrap">
        <SectionHeading
          index="05"
          eyebrow="Control and privacy"
          title="You stay"
          quiet="in charge."
        >
          It writes to real people under your name, so the rules are strict and in the open.
        </SectionHeading>
        <Reveal className="lp-grid lp-body sm:grid-cols-2 lg:grid-cols-3">
          {TRUST.map((item) => (
            <div key={item.title} className="lp-cell p-5 sm:p-6">
              <h3 className="flex items-center gap-2 text-base font-sans-semibold">
                <LandingIcon n={item.icon} className="text-accent" />
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-ink-muted">{item.body}</p>
            </div>
          ))}
        </Reveal>
        <Reveal className="mt-4 flex flex-wrap items-center gap-4 rounded-card bg-accent p-5 text-on-ink sm:p-6">
          <LandingIcon n="code" size="lg" />
          <p className="min-w-0 flex-1 basis-64 text-sm">
            IntroLee is open source under the MIT license. Read every rule above in the code.
          </p>
          <a
            href={REPO_URL}
            rel="noopener noreferrer"
            target="_blank"
            className="lp-btn lp-btn-white"
          >
            <Ic n="github" size="s" />
            View on GitHub
          </a>
        </Reveal>
      </div>
    </section>
  );
}
