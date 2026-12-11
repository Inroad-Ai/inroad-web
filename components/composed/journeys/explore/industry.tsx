"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { DEFAULT_INDUSTRY } from "@/lib/workspace/fixtures/explore";

/** The industry in the URL, or the default for the short routes /people, /moving and /primer. */
export function useIndustrySlug(prop?: string): string {
  const params = useParams<{ industry?: string }>();
  return prop ?? params?.industry ?? DEFAULT_INDUSTRY;
}

export function UnknownIndustry() {
  return (
    <EmptyBlock
      title="We do not have that industry"
      action={
        <Button href="/explore" variant="quiet" size="sm">
          Back to Explore
        </Button>
      }
    >
      Pick one of the six industries on the Explore page.
    </EmptyBlock>
  );
}

/** Links between the pages of one industry. */
export function IndustryNav({ slug, current }: { slug: string; current?: string }) {
  const items = [
    { id: "overview", label: "Overview", href: `/explore/${slug}` },
    { id: "people", label: "People", href: `/explore/${slug}/people` },
    { id: "moving", label: "What is moving", href: `/explore/${slug}/moving` },
    { id: "primer", label: "Primer", href: `/explore/${slug}/primer` },
  ];
  const tab =
    "relative inline-flex h-10 items-center px-3 font-sans-medium transition-colors duration-fast after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full";
  return (
    <nav
      aria-label="This industry"
      className="mb-5 flex flex-wrap gap-1 border-b border-line text-sm"
    >
      {items.map((i) =>
        i.id === current ? (
          <span key={i.id} aria-current="page" className={`${tab} text-ink after:bg-ink`}>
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
