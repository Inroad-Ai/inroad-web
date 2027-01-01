"use client";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { PanelFrame } from "@/components/ui/SidePanel";
import { TextLink } from "@/components/ui/TextLink";
import { useExploreProblem, type ExplorePrimer } from "@/lib/data/explore";

import { PrimerArticle } from "./PrimerArticle";
import { PrimerSources } from "./PrimerSources";
import { ProblemDetail } from "./ProblemDetail";
import { SaveButton } from "./Trail";

/** What every record in Explore's side panel gets. */
export interface Frame {
  slug: string;
  onClose: () => void;
}

/** One problem, read when its card is pressed. */
export function ProblemFrame({
  problem,
  title,
  slug,
  onClose,
}: Frame & { problem: string; title: string }) {
  const read = useExploreProblem(slug, problem);
  const found = read.status === "ready" ? read.data : null;
  const href = `/explore/${slug}/${problem}`;
  return (
    <PanelFrame
      title={title}
      sub={found?.summary}
      onClose={onClose}
      footer={
        <>
          <SaveButton
            item={{ id: `problem:${slug}:${problem}`, kind: "Problem", label: title, href }}
            follow
          />
          <TextLink href={href} className="ml-auto text-sm">
            Open as a page
          </TextLink>
        </>
      }
    >
      {read.status === "loading" ? (
        <ListSkeleton label="Loading this problem" />
      ) : read.status === "error" ? (
        <ErrorBlock what="this problem" message={read.message} onRetry={read.reload} />
      ) : found ? (
        <div className="grid grid-cols-1 gap-4">
          <ProblemDetail slug={slug} problem={found} narrow />
        </div>
      ) : (
        <p className="text-sm text-ink-muted">This problem is not listed any more.</p>
      )}
    </PanelFrame>
  );
}

/** The whole primer, with the pages it was written from. */
export function PrimerFrame({
  primer,
  name,
  slug,
  onClose,
}: Frame & { primer: ExplorePrimer; name: string }) {
  return (
    <PanelFrame
      title={`${name}: a primer`}
      onClose={onClose}
      footer={
        <TextLink href={`/explore/${slug}/primer`} className="text-sm">
          Open as a page
        </TextLink>
      }
    >
      <div className="grid grid-cols-1 gap-6">
        <PrimerArticle primer={primer} />
        <PrimerSources sources={primer.sources} />
      </div>
    </PanelFrame>
  );
}
