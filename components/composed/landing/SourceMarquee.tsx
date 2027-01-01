import Image from "next/image";

import { SOURCES } from "@/lib/landing/landing-copy";

/** The public places the research reads, as one still row. */
export function SourceMarquee() {
  return (
    <section className="lp-wrap pt-10" aria-labelledby="lp-sources">
      <h2 id="lp-sources" className="text-center text-sm font-sans-regular text-ink-muted">
        Reads company sites, news and the public hiring boards on
      </h2>
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
        {SOURCES.map((source) => (
          <li key={source.label} className="flex items-center gap-2 whitespace-nowrap">
            <Image
              src={source.logo}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 rounded-chip object-contain"
              unoptimized
            />
            <span className="text-sm font-sans-semibold">{source.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
