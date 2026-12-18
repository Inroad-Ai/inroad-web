"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import type { DataState } from "@/lib/data/types";

/** Where /people, /moving and /primer open without an industry in the URL. */
export const DEFAULT_INDUSTRY = "climate-tech";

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
      We do not cover it yet. Pick one of the industries on the Explore page.
    </EmptyBlock>
  );
}

/** Loading, error and "no such industry" for every Explore read. */
export function Loaded<T>({
  state,
  children,
  missing = <UnknownIndustry />,
}: {
  state: DataState<T | null>;
  children: (data: T) => ReactNode;
  missing?: ReactNode;
}) {
  if (state.status === "loading") return <Skeleton className="h-64 rounded-md" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
  if (state.data === null) return <>{missing}</>;
  return <>{children(state.data)}</>;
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
