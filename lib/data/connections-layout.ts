/** Where everything in the "How you are connected" drawing goes, worked out
 * from the groups and the size of the box alone. Pure and deterministic.
 * Every node has a fixed size (names are cut to two lines by the screen), so a
 * long name can never push into another. */

export interface Box {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/** A rectangle by its centre. */
export interface Rect extends Point {
  w: number;
  h: number;
}

/** Someone drawn only because a person she met is on the same page. */
export interface Reached {
  id: string;
  via: string;
}

/** The group of a reached person: no pill, no line from You. */
export const REACHED = "reached";

export interface LayoutGroup {
  kind: string;
  label: string;
  /** Person ids, best first. Each person is in one group only. */
  people: string[];
}

export interface PlacedPerson {
  id: string;
  group: string;
  rect: Rect;
  /** Where the lines end: the middle of the avatar. */
  avatar: Point;
}

export interface PlacedPill {
  kind: string;
  label: string;
  rect: Rect;
}

export interface Layout {
  you: Rect;
  youAvatar: Point;
  people: PlacedPerson[];
  pills: PlacedPill[];
}

const COMPACT_BELOW = 500;
const FEW = 3;
const GAP = 4;
/** Centre of the avatar, measured from the top of its node. */
const AVATAR_AT = 26;
const YOU = { w: 84, h: 104, avatarAt: 40 };
const STEP = 6;
/** Air kept round a pill. */
const PILL_AIR = 4;
/** How much taller each try is, and where to stop trying. */
const TALLER = 40;
const TALLEST = 2400;

export const isCompact = (width: number): boolean => width < COMPACT_BELOW;

/** A few people get a shorter panel, so they are not lost in it. */
export function boxHeight(people: number, width: number): number {
  if (people <= FEW) return isCompact(width) ? 460 : 560;
  return isCompact(width) ? 560 : 660;
}

export const nodeSize = (width: number) =>
  isCompact(width) ? { w: 72, h: 84 } : { w: 112, h: 84 };

export function pillSize(label: string, width: number): { w: number; h: number } {
  const compact = isCompact(width);
  const widest = compact ? 148 : 180;
  return { w: Math.min(widest, Math.ceil(label.length * 7) + 28), h: compact ? 36 : 34 };
}

export function overlaps(a: Rect, b: Rect): boolean {
  return Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
}

export function inside(rect: Rect, box: Box): boolean {
  return (
    rect.x - rect.w / 2 >= 0 &&
    rect.y - rect.h / 2 >= 0 &&
    rect.x + rect.w / 2 <= box.width &&
    rect.y + rect.h / 2 <= box.height
  );
}

/** The free place for a rectangle that is closest to where it would like to
 * be. Null when the box has no room left. */
export function freeSpot(
  wanted: Point,
  size: { w: number; h: number },
  taken: Rect[],
  box: Box,
): Rect | null {
  const fits = (rect: Rect) => inside(rect, box) && !taken.some((other) => overlaps(rect, other));
  const first = { ...wanted, ...size };
  if (fits(first)) return first;
  let best: Rect | null = null;
  let bestAway = Infinity;
  for (let x = size.w / 2 + 2; x <= box.width - size.w / 2; x += STEP) {
    for (let y = size.h / 2 + 2; y <= box.height - size.h / 2; y += STEP) {
      const away = (x - wanted.x) ** 2 + (y - wanted.y) ** 2;
      if (away >= bestAway) continue;
      const rect = { x, y, ...size };
      if (!fits(rect)) continue;
      best = rect;
      bestAway = away;
    }
  }
  return best;
}

const youAt = (centre: Point): Rect => ({ x: centre.x, y: centre.y, w: YOU.w, h: YOU.h });

const clear = (rects: Rect[]): boolean =>
  rects.every((a, i) => rects.slice(i + 1).every((b) => !overlaps(a, b)));

/** Where the angles start and how they go round, in degrees. One, two and
 * three people are set so that they reach across the panel. */
function angles(n: number, width: number): number[] {
  if (n === 2 && !isCompact(width)) return [200, 20];
  const start = -90 + (n % 2 === 0 && n > 2 ? 180 / n : 0);
  return Array.from({ length: n }, (_, i) => start + (i * 360) / n);
}

/** People spread evenly round an oval, the first at the top. */
function oval(n: number, box: Box, node: { w: number; h: number }): Point[] {
  const centre = { x: box.width / 2, y: box.height / 2 };
  const rx = (box.width / 2 - node.w / 2 - GAP) * (n <= FEW ? 0.92 : 1);
  const full = box.height / 2 - node.h / 2 - GAP;
  // Three make a triangle, lower than the box: stretch it to fill, since the
  // whole drawing is centred afterwards.
  const ry = n === 3 ? full * 1.25 : n === 2 && !isCompact(box.width) ? full * 0.9 : full;
  return angles(n, box.width).map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return { x: centre.x + rx * Math.cos(angle), y: centre.y + ry * Math.sin(angle) };
  });
}

/** How many of `n` go on each side, in proportion to the room on it. */
function share(n: number, room: number[]): number[] {
  const total = room.reduce((sum, r) => sum + r, 0);
  const quota = room.map((r) => Math.min(r, (n * r) / total));
  const counts = quota.map(Math.floor);
  const order = quota
    .map((q, i) => ({ i, rest: q - Math.floor(q) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  let left = Math.min(n, total) - counts.reduce((sum, c) => sum + c, 0);
  for (const { i } of order) {
    if (left <= 0) break;
    if (counts[i] >= room[i]) continue;
    counts[i] += 1;
    left -= 1;
  }
  return counts;
}

/** For a full drawing: people round the four edges, clockwise from top left. */
function edges(n: number, box: Box, node: { w: number; h: number }): Point[] {
  const { width, height } = box;
  const across = Math.floor(width / (node.w + GAP));
  const band = height - 2 * (node.h + GAP);
  const down = Math.max(0, Math.floor(band / (node.h + GAP)));
  const [top, right, bottom, left] = share(n, [across, down, across, down]);
  const along = (count: number, length: number) =>
    Array.from({ length: count }, (_, i) => (length * (i + 0.5)) / count);
  const from = node.h + GAP;
  const edge = 2;
  return [
    ...along(top, width).map((x) => ({ x, y: node.h / 2 + edge })),
    ...along(right, band).map((y) => ({ x: width - node.w / 2 - edge, y: from + y })),
    ...along(bottom, width).map((x) => ({ x: width - x, y: height - node.h / 2 - edge })),
    ...along(left, band).map((y) => ({ x: node.w / 2 + edge, y: from + band - y })),
  ];
}

/** Draws at most as many people as the box holds; the screen keeps to 14. */
export function layoutConnections(
  groups: LayoutGroup[],
  box: Box,
  reached: Reached[] = [],
): Layout {
  const listed = groups.flatMap((group) => group.people.map((id) => ({ id, group: group.kind })));
  // Beside the person who leads to them, so the line between the two is short.
  for (const { id, via } of reached) {
    const at = listed.findIndex((p) => p.id === via);
    if (at >= 0) listed.splice(at + 1, 0, { id, group: REACHED });
  }
  const node = nodeSize(box.width);
  const centre = { x: box.width / 2, y: box.height / 2 };
  let you = youAt(centre);

  let points = oval(listed.length, box, node);
  const rects = () => points.map((p) => ({ ...p, ...node }));
  if (!clear([you, ...rects()])) {
    points = edges(listed.length, box, node);
  } else if (listed.length) {
    // Few people sit in the middle of the panel, not at its top.
    const all = [you, ...rects()];
    const high = Math.min(...all.map((r) => r.y - r.h / 2));
    const low = Math.max(...all.map((r) => r.y + r.h / 2));
    const shift = box.height / 2 - (high + low) / 2;
    points = points.map((p) => ({ x: p.x, y: p.y + shift }));
    you = youAt({ x: centre.x, y: centre.y + shift });
  }

  const people = points.map((point, i) => ({
    ...listed[i],
    rect: { ...point, ...node },
    avatar: { x: point.x, y: point.y - node.h / 2 + AVATAR_AT },
  }));
  const youAvatar = { x: you.x, y: you.y - you.h / 2 + YOU.avatarAt };

  const taken: Rect[] = [you, ...people.map((p) => p.rect)];
  const pills: PlacedPill[] = [];
  for (const group of groups) {
    const members = people.filter((p) => p.group === group.kind);
    if (!members.length) continue;
    const mean = {
      x: members.reduce((sum, p) => sum + p.avatar.x, 0) / members.length,
      y: members.reduce((sum, p) => sum + p.avatar.y, 0) / members.length,
    };
    const wanted = {
      x: youAvatar.x + (mean.x - youAvatar.x) * 0.52,
      y: youAvatar.y + (mean.y - youAvatar.y) * 0.52,
    };
    const size = pillSize(group.label, box.width);
    const held = taken.map((r) => ({ ...r, w: r.w + PILL_AIR * 2, h: r.h + PILL_AIR * 2 }));
    const rect = freeSpot(wanted, size, held, box) ??
      freeSpot(wanted, size, taken, box) ?? { ...wanted, ...size };
    taken.push(rect);
    pills.push({ kind: group.kind, label: group.label, rect });
  }
  return { you, youAvatar, people, pills };
}

function fits(layout: Layout, box: Box): boolean {
  const all = [layout.you, ...layout.people.map((p) => p.rect), ...layout.pills.map((p) => p.rect)];
  return all.every((rect) => inside(rect, box)) && clear(all);
}

/** The drawing at this width, as tall as it has to be for nothing to cover
 * anything: a phone with many people needs more than the usual panel. */
export function fitConnections(
  groups: LayoutGroup[],
  width: number,
  reached: Reached[] = [],
): { layout: Layout; box: Box } {
  const people = groups.reduce((sum, group) => sum + group.people.length, reached.length);
  let box = { width, height: boxHeight(people, width) };
  let layout = layoutConnections(groups, box, reached);
  while (!fits(layout, box) && box.height < TALLEST) {
    box = { width, height: box.height + TALLER };
    layout = layoutConnections(groups, box, reached);
  }
  return { layout, box };
}

const at = (p: Point) => `${Math.round(p.x)} ${Math.round(p.y)}`;

export const straight = (from: Point, to: Point): string => `M${at(from)}L${at(to)}`;

/** From a pill out to a person, leaving the pill sideways. */
export const curve = (from: Point, to: Point): string =>
  `M${at(from)}Q${at({ x: (from.x + to.x) / 2, y: from.y })} ${at(to)}`;

/** The line between two people who are on the same page: bowed away from
 * "You", and where its words would sit. */
export function bowed(a: Point, b: Point, you: Point, box: Box): { d: string; middle: Point } {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const away = Math.hypot(mid.x - you.x, mid.y - you.y);
  const unit = away ? { x: (mid.x - you.x) / away, y: (mid.y - you.y) / away } : { x: 0, y: 1 };
  const within = (value: number, max: number) => Math.min(max - 2, Math.max(2, value));
  const control = {
    x: within(mid.x + unit.x * 120, box.width),
    y: within(mid.y + unit.y * 120, box.height),
  };
  return {
    d: `M${at(a)}Q${at(control)} ${at(b)}`,
    middle: { x: (mid.x + control.x) / 2, y: (mid.y + control.y) / 2 },
  };
}
