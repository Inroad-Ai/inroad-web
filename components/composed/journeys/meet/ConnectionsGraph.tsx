"use client";

import { Avatar } from "@/components/ui/Avatar";
import { useElementWidth } from "@/hooks/useElementWidth";
import type { Connections } from "@/lib/api-client/meet-people";
import {
  bowed,
  boxHeight,
  curve,
  fitConnections,
  freeSpot,
  isCompact,
  straight,
  type Layout,
  type LayoutGroup,
  type Reached,
  type Rect,
} from "@/lib/data/connections-layout";

type Path = Connections["paths"][number];

export interface DrawnPerson {
  person_id: string;
  name: string;
  /** What is shared. Absent for someone on a path with nothing in common. */
  text?: string;
}

const PATH_WORDS = "On the same event page";
const PATH_SIZE = { w: 172, h: 26 };

const place = (rect: Rect) => ({
  left: rect.x - rect.w / 2,
  top: rect.y - rect.h / 2,
  width: rect.w,
  height: rect.h,
});

/** The curved lines: grey ones first, so the chosen way is drawn on top. */
function Lines({
  layout,
  width,
  height,
  on,
  dashed,
}: {
  layout: Layout;
  width: number;
  height: number;
  /** The people whose way from You is drawn in blue. */
  on: Set<string>;
  dashed: { d: string; on: boolean }[];
}) {
  const lines = layout.pills.flatMap((pill) => {
    const members = layout.people.filter((p) => p.group === pill.kind);
    return [
      {
        key: pill.kind,
        d: straight(layout.youAvatar, pill.rect),
        on: members.some((p) => on.has(p.id)),
      },
      ...members.map((p) => ({ key: p.id, d: curve(pill.rect, p.avatar), on: on.has(p.id) })),
    ];
  });
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 fill-none"
    >
      {[...lines.filter((l) => !l.on), ...lines.filter((l) => l.on)].map((line) => (
        <path
          key={line.key}
          d={line.d}
          className={line.on ? "stroke-accent" : "stroke-line-strong"}
          strokeWidth={line.on ? 2.5 : 1.5}
        />
      ))}
      {dashed.map((line) => (
        <path
          key={line.d}
          d={line.d}
          className={line.on ? "stroke-accent" : "stroke-accent-line"}
          strokeWidth={line.on ? 2.5 : 1.5}
          strokeDasharray="6 5"
        />
      ))}
    </svg>
  );
}

/** You in the middle, a pill for each kind of shared thing, people outside. */
export function ConnectionsGraph({
  groups,
  reached,
  people,
  paths,
  chosen,
  userName,
  onChoose,
}: {
  groups: LayoutGroup[];
  reached: Reached[];
  people: DrawnPerson[];
  paths: Path[];
  chosen: string | null;
  userName: string;
  onChoose: (personId: string) => void;
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const fitted = width ? fitConnections(groups, width, reached) : null;
  const layout = fitted?.layout ?? null;
  // Before the width is known, the usual panel holds the place.
  const count = groups.reduce((sum, group) => sum + group.people.length, reached.length);
  const box = fitted?.box ?? { width, height: boxHeight(count, 730) };
  const { height } = box;
  const byId = new Map(people.map((p) => [p.person_id, p]));

  const on = new Set<string>(chosen ? [chosen] : []);
  const dashed: { d: string; on: boolean }[] = [];
  const labels: Rect[] = [];
  if (layout) {
    const taken = [layout.you, ...layout.people.map((p) => p.rect)];
    taken.push(...layout.pills.map((p) => p.rect));
    const mine = (path: Path) => path.to_person_id === chosen || path.via_person_id === chosen;
    // The chosen way first, so its words get the best place. Another way shows
    // only when it is the sole line to someone.
    for (const path of [...paths].sort((a, b) => Number(mine(b)) - Number(mine(a)))) {
      const lit = mine(path);
      if (!lit && !reached.some((r) => r.id === path.to_person_id)) continue;
      const from = layout.people.find((p) => p.id === path.via_person_id);
      const to = layout.people.find((p) => p.id === path.to_person_id);
      if (!from || !to) continue;
      if (lit) on.add(from.id);
      const line = bowed(from.avatar, to.avatar, layout.youAvatar, box);
      dashed.push({ d: line.d, on: lit });
      const spot = freeSpot(line.middle, PATH_SIZE, [...taken, ...labels], box);
      if (spot) labels.push(spot);
    }
  }

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {layout ? (
        <>
          <Lines layout={layout} width={width} height={height} on={on} dashed={dashed} />
          <div
            className="pointer-events-none absolute flex flex-col items-center pt-4"
            style={place(layout.you)}
          >
            <span aria-hidden className="rounded-full ring-2 ring-accent ring-offset-4">
              <Avatar name={userName} size="lg" />
            </span>
            <span className="mt-2 rounded-chip bg-surface px-1.5 text-sm font-sans-semibold text-ink">
              You
            </span>
          </div>
          {/* In drawing order, so Tab goes round the circle. */}
          {layout.people.map((node) => {
            const person = byId.get(node.id);
            if (!person) return null;
            const picked = node.id === chosen;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={picked}
                title={person.name}
                onClick={() => onChoose(node.id)}
                onFocus={(event) => {
                  // Keyboard only: a mouse press must not redraw before its click.
                  if (event.currentTarget.matches(":focus-visible")) onChoose(node.id);
                }}
                className="group absolute flex flex-col items-center rounded-card pt-1.5 text-center"
                style={place(node.rect)}
              >
                <span
                  className={`rounded-full ${
                    picked
                      ? "ring-2 ring-accent ring-offset-2"
                      : "ring-accent-subtle group-hover:ring-4"
                  }`}
                >
                  <Avatar name={person.name} />
                </span>
                <span
                  className={`mt-1.5 line-clamp-2 max-w-full break-words rounded-chip bg-surface px-1 text-center text-xs leading-4 ${
                    picked ? "font-sans-semibold text-accent-hover" : "font-sans-medium text-ink"
                  }`}
                >
                  {person.name}
                </span>
              </button>
            );
          })}
          {layout.pills.map((pill) => {
            const members = layout.people.filter((p) => p.group === pill.kind);
            const active = members.some((p) => on.has(p.id));
            const next = members[(members.findIndex((p) => p.id === chosen) + 1) % members.length];
            return (
              <button
                key={pill.kind}
                type="button"
                aria-label={`${pill.label}: choose ${byId.get(next.id)?.name ?? "a person"}`}
                onClick={() => onChoose(next.id)}
                className={`absolute rounded-full border border-solid px-3 text-center text-xs shadow-sm ${
                  isCompact(width) ? "after:absolute after:inset-x-0 after:-inset-y-1" : ""
                } ${
                  active
                    ? "border-accent bg-accent text-on-ink"
                    : "border-line-strong bg-surface text-ink hover:border-accent-line"
                }`}
                style={place(pill.rect)}
              >
                <span className="block truncate">{pill.label}</span>
              </button>
            );
          })}
          {labels.map((rect) => (
            <span
              key={`${rect.x}:${rect.y}`}
              aria-hidden
              className="absolute grid place-items-center whitespace-nowrap rounded-chip border border-dashed border-accent-line bg-surface text-xs text-accent-hover"
              style={place(rect)}
            >
              {PATH_WORDS}
            </span>
          ))}
        </>
      ) : null}
      <ul className="sr-only" aria-label="The drawing in words">
        {groups.flatMap((group) =>
          group.people.map((id) => (
            <li key={id}>
              You and {byId.get(id)?.name}: {group.label}. {byId.get(id)?.text}
            </li>
          )),
        )}
        {reached.map(({ id }) => (
          <li key={id}>{byId.get(id)?.name}: reached through someone you met.</li>
        ))}
        {paths.map((path) => (
          <li key={`${path.via_person_id}:${path.to_person_id}`}>
            {path.via_name} and {path.to_name} are on the same event page.
          </li>
        ))}
      </ul>
    </div>
  );
}
