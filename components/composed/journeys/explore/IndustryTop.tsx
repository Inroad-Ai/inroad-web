import Link from "next/link";

import { FEATURES } from "@/lib/features";

import { Trail } from "./Trail";

/** Links between the pages of one industry. */
function IndustryNav({ slug, current }: { slug: string; current?: string }) {
  const items = [
    { id: "overview", label: "Overview", href: `/explore/${slug}` },
    ...(FEATURES.exploreRedesign
      ? [
          { id: "map", label: "Market map", href: `/explore/${slug}/map` },
          { id: "companies", label: "Companies", href: `/explore/${slug}/companies` },
        ]
      : []),
    { id: "people", label: "People", href: `/explore/${slug}/people` },
    { id: "moving", label: "What is moving", href: `/explore/${slug}/moving` },
    { id: "primer", label: "Primer", href: `/explore/${slug}/primer` },
  ];
  const tab =
    "relative inline-flex h-10 items-center px-3 max-sm:px-2 font-sans-medium transition-colors duration-fast after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full";
  return (
    <nav
      aria-label="This industry"
      className="mb-4 flex flex-wrap gap-1 border-b border-line text-sm"
    >
      {items.map((i) =>
        i.id === current ? (
          <span key={i.id} aria-current="page" className={`${tab} text-ink after:bg-accent`}>
            {i.label}
          </span>
        ) : (
          <Link
            key={i.id}
            href={i.href}
            className={`${tab} text-ink-muted after:bg-transparent hover:text-ink hover:after:bg-line-strong`}
          >
            {i.label}
          </Link>
        ),
      )}
    </nav>
  );
}

/** Above every page of an industry: the way back, and its other pages. */
export function IndustryTop({
  slug,
  name,
  current,
  label,
}: {
  slug: string;
  name: string;
  current: string;
  /** The page, for the trail. Left out on the industry's own page. */
  label?: string;
}) {
  return (
    <>
      <Trail
        crumbs={label ? [{ label: name, href: `/explore/${slug}` }, { label }] : [{ label: name }]}
      />
      <IndustryNav slug={slug} current={current} />
    </>
  );
}
