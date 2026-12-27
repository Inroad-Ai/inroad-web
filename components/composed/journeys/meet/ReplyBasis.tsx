import { Ic } from "@/components/ui/kit";

/** What the written answer used. */
export function ReplyBasis({ items }: { items: { title: string; detail: string }[] }) {
  return (
    <section>
      <h2 className="mb-1 text-base font-sans-semibold text-ink">Your answer is based on</h2>
      <ul className="grid gap-2">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex gap-2.5 rounded-card border border-line-strong bg-paper px-3.5 py-2.5 text-sm"
          >
            <span className="mt-0.5 text-success">
              <Ic n="check" size="s" />
            </span>
            <span className="min-w-0">
              <span className="block font-sans-semibold text-ink">{item.title}</span>
              <span className="block break-words text-ink-muted">{item.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
