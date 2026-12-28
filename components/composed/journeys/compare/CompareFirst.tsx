import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { FirstToMeet } from "@/lib/data/compare-people";
import { mainAction } from "@/lib/data/meet-list";

/** Who to write to first, the reason, and the way to their message. */
export function CompareFirst({ first }: { first: FirstToMeet }) {
  if (first.kind !== "person") {
    return (
      <Notice tone="neutral" boxed>
        {first.kind === "tie"
          ? "These people rank the same, so nobody is put first. Pick by the answers above."
          : "Nobody here is waiting for a first message."}
      </Notice>
    );
  }
  const { person } = first;
  const reason = person.common_ground?.[0]?.text ?? person.why;
  const main = mainAction(person);
  return (
    <section
      aria-label="Start here"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-card border border-accent-line bg-accent-subtle px-4 py-3"
    >
      <Avatar name={person.name} />
      <div className="min-w-0 flex-1 basis-52">
        <p className="font-sans-semibold text-ink">Start with {person.name}</p>
        <p className="break-words text-sm text-ink-muted">
          {reason ?? "They rank highest of the people here."}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="quiet" href={`/contacts/${person.id}`}>
          See why
        </Button>
        {main ? (
          <Button size="sm" href={main.href} icon={<Ic n={main.icon} size="s" />}>
            {main.label}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
