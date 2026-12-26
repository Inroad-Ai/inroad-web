import Image from "next/image";

import { SOURCES } from "@/lib/landing/landing-copy";

function List({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined}>
      {SOURCES.map((source) => (
        <li key={source.label} className="flex items-center gap-3 whitespace-nowrap">
          <Image
            src={source.logo}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-md object-contain"
            unoptimized
          />
          <span className="text-2xl font-sans-bold tracking-display text-night">
            {source.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The public places the research reads, scrolling past. The second list closes the loop. */
export function SourceMarquee() {
  return (
    <section className="pt-10 pb-2" aria-labelledby="lp-sources">
      <h2 id="lp-sources" className="text-center text-base font-sans-regular text-ink-muted">
        Reads company sites, news and the public hiring boards on
      </h2>
      <div className="lp-marquee mt-8">
        <div className="lp-marquee-track">
          <List />
          <List hidden />
        </div>
      </div>
    </section>
  );
}
