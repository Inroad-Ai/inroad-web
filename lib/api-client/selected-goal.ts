/** The goal selected in the app, sent with every API request so goal-scoped
 * routes (Today, Companies, People, Review) act on it. The API uses it only
 * when it is one of the person's own job searches. */
export const GOAL_HEADER = "X-Inroad-Goal";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let selected: string | null = null;

/** Sample-data goal ids ("goal-1") are local only and never sent. */
export function setSelectedGoal(goalId: string | null | undefined): void {
  selected = goalId && UUID.test(goalId) ? goalId : null;
}

export function selectedGoal(): string | null {
  return selected;
}

export function withSelectedGoal(
  input: Request | string | URL,
  init?: RequestInit,
): [Request | string | URL, RequestInit | undefined] {
  if (!selected) return [input, init];
  if (input instanceof Request) {
    const request = new Request(input, init);
    request.headers.set(GOAL_HEADER, selected);
    return [request, undefined];
  }
  const headers = new Headers(init?.headers);
  headers.set(GOAL_HEADER, selected);
  return [input, { ...init, headers }];
}
