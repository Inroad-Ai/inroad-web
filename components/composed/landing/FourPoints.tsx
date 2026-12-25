import { Ic } from "@/components/ui/kit";
import { POINTS } from "@/lib/landing/landing-copy";

export function FourPoints() {
  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
      {POINTS.map((point) => (
        <div key={point.title}>
          <span className="grid h-10 w-10 place-items-center rounded-sm bg-accent-subtle text-accent">
            <Ic n={point.icon} />
          </span>
          <h2 className="mt-4 text-base font-sans-semibold text-ink">{point.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{point.body}</p>
        </div>
      ))}
    </section>
  );
}
