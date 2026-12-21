import { Badge } from "@/components/ui/Badge";

export interface SoonItem {
  name: string;
  line: string;
}

/** Features that are planned but not built. Names and one plain line only, never sample results. */
export function ComingSoon({
  items,
  title = "Coming soon",
}: {
  items: SoonItem[];
  title?: string;
}) {
  return (
    <section className="rounded-md border border-dashed border-line-strong p-4">
      <h2 className="font-sans-semibold text-ink">{title}</h2>
      <ul className="mt-3 space-y-3">
        {items.map((item) => (
          <li key={item.name} className="flex items-start justify-between gap-3 text-sm">
            <span className="min-w-0">
              <span className="block text-ink">{item.name}</span>
              <span className="block text-ink-muted">{item.line}</span>
            </span>
            <Badge>Soon</Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}
