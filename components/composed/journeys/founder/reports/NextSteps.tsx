import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Ic } from "@/components/ui/kit";
import type { Advice } from "@/lib/founder/report";

export function NextSteps({ steps }: { steps: Advice[] }) {
  if (!steps.length) return null;
  return (
    <section className="mt-2 print:hidden">
      <h2 className="mb-3 font-sans-semibold text-ink">What to do with this</h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {steps.map((step) => (
          <Card as="li" key={step.title} className="flex flex-col items-start gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-accent-subtle text-accent">
              <Ic n={step.icon} />
            </span>
            <h3 className="font-sans-semibold text-ink">{step.title}</h3>
            <p className="flex-1 text-sm text-ink-muted">{step.detail}</p>
            <Button href={step.href} size="sm" variant="quiet" className="max-sm:h-11">
              {step.action}
            </Button>
          </Card>
        ))}
      </ul>
    </section>
  );
}
