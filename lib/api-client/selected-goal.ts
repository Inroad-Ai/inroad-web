/** The goal selected in the app, sent with every API request so goal-scoped
 * routes (Today, Companies, People, Review) act on it. The API uses it only
 * when it is one of the person's own job searches. */
export const GOAL_HEADER = "X-Inroad-Goal";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Kept across page loads: a page asks for goal data before the goals have
// loaded. The API ignores an id that is not the person's own goal.
const STORED = "inroad:selected-goal";

let selected: string | null = null;

/** Sample-data goal ids ("goal-1") are local only and never sent. */
export function setSelectedGoal(goalId: string | null | undefined): void {
  selected = goalId && UUID.test(goalId) ? goalId : null;
  if (selected) store()?.setItem(STORED, selected);
}

export function selectedGoal(): string | null {
  return selected ?? store()?.getItem(STORED) ?? null;
}

/** The browser's storage, or null on the server or when it is blocked. */
function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function withSelectedGoal(
  input: Request | string | URL,
  init?: RequestInit,
): [Request | string | URL, RequestInit | undefined] {
  const goal = selectedGoal();
  if (!goal) return [input, init];
  if (input instanceof Request) {
    const request = new Request(input, init);
    // A request that names its goal keeps it: a held send must go to the goal it was made in.
    if (!request.headers.has(GOAL_HEADER)) request.headers.set(GOAL_HEADER, goal);
    return [request, undefined];
  }
  const headers = new Headers(init?.headers);
  if (!headers.has(GOAL_HEADER)) headers.set(GOAL_HEADER, goal);
  return [input, { ...init, headers }];
}
