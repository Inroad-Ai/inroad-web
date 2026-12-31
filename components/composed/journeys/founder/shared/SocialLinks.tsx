import { Ic } from "@/components/ui/kit";
import { webLink } from "@/lib/founder/customers";
import type { SocialLink } from "@/lib/founder/facts";

const NAMES: Record<SocialLink["kind"], string> = {
  linkedin: "LinkedIn",
  x: "X",
  facebook: "Facebook",
  instagram: "Instagram",
  github: "GitHub",
  youtube: "YouTube",
};

/** Small icons to the pages somebody has elsewhere. Draws nothing when there are none. */
export function SocialLinks({
  links,
  name,
}: {
  links: SocialLink[] | undefined;
  /** Whose pages they are, for screen readers. */
  name: string;
}) {
  const shown = (links ?? []).filter((link) => webLink(link.url));
  if (!shown.length) return null;
  return (
    <span className="-mx-1 inline-flex shrink-0 items-center gap-0.5 touch:gap-5">
      {shown.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${name} on ${NAMES[link.kind]}`}
          title={NAMES[link.kind]}
          className="relative grid h-6 w-6 place-items-center rounded-sm text-ink-muted transition-colors duration-fast touch:after:absolute touch:after:-inset-2.5 touch:after:content-[''] hover:bg-accent-subtle hover:text-accent"
        >
          <Ic n={link.kind === "x" ? "xsocial" : link.kind} size="s" />
        </a>
      ))}
    </span>
  );
}
