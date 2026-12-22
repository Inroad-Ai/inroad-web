import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function FinalCta() {
  return (
    <section className="px-4 pb-24 pt-8 text-center sm:px-8">
      <Reveal offset={10}>
        <h2 className="mx-auto max-w-2xl text-balance font-display text-section text-ink">
          Tell us what you want.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-lg text-ink-muted">
          Four minutes from your email to your first results.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/signup" size="lg">
            Start free
          </Button>
          <Button href="/login" variant="quiet" size="lg">
            Sign in
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
