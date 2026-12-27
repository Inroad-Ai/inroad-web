import { Avatar } from "@/components/ui/Avatar";

/** The people who are not in the drawing, as quiet buttons that choose them. */
export function ConnectionPeopleList({
  title,
  people,
  chosen,
  onChoose,
}: {
  title: string;
  people: { person_id: string; name: string }[];
  chosen: string | null;
  onChoose: (personId: string) => void;
}) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 text-sm text-ink-muted">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {people.map((person) => (
          <li key={person.person_id}>
            <button
              type="button"
              aria-pressed={chosen === person.person_id}
              onClick={() => onChoose(person.person_id)}
              className={`flex h-9 items-center gap-2 rounded-full border border-solid pl-1.5 pr-3 text-sm text-ink max-sm:h-11 ${
                chosen === person.person_id
                  ? "border-accent bg-accent-subtle"
                  : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              <Avatar name={person.name} size="xs" />
              {person.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
