import { Checkbox } from "@/components/ui/Checkbox";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSiteLook } from "@/lib/data/founder";
import { siteName } from "@/lib/founder/product";

/** One of several websites the founder pasted, to tick when it is their product. */
export function SiteChoice({
  website,
  checked,
  known,
  onChange,
}: {
  website: string;
  checked: boolean;
  /** The founder already has it as a product. */
  known: boolean;
  onChange: (checked: boolean) => void;
}) {
  const look = useSiteLook(website);
  const site = siteName(website);
  const facts = look && look !== "looking" ? look.facts : null;
  const closed = look && look !== "looking" && look.status === "unreachable";
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-card border border-line bg-surface p-3 hover:bg-surface-raised has-[:checked]:border-accent-line has-[:checked]:bg-accent-subtle">
      <Checkbox checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <CompanyLogo logoUrl={facts?.logo_url ?? null} seed={site} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-sans-semibold text-ink">
          {facts?.name ?? site}
        </span>
        {look === "looking" ? (
          <Skeleton className="mt-1.5 h-2.5 w-2/3" />
        ) : (
          <span className="line-clamp-2 text-xs text-ink-muted">
            {closed ? "Did not open just now. We try again when we start." : (facts?.about ?? site)}
          </span>
        )}
        {known ? (
          <span className="mt-0.5 block text-xs font-sans-semibold text-ink">
            You already have this one
          </span>
        ) : null}
      </span>
    </label>
  );
}
