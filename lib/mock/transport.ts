import { userIdFromAccess } from "./session";
import { loadState, saveState, type MockState, type MockUser } from "./store";

export interface Ctx {
  req: Request;
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
  state: MockState;
  /** Null when there is no valid access token. */
  user: MockUser | null;
}

export type Handler = (ctx: Ctx) => Promise<Response> | Response;

interface Route {
  method: string;
  pattern: RegExp;
  keys: string[];
  handler: Handler;
}

export const json = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export const fail = (status: number, code: string, message: string): Response =>
  json({ error: { code, message } }, status);

export const unauthorized = () => fail(401, "unauthorized", "Sign in again.");

const routes: Route[] = [];

/** `path` may contain {param} segments. */
export function route(method: string, path: string, handler: Handler): void {
  const keys: string[] = [];
  const source = path.replace(/\{(\w+)\}/g, (_, key: string) => {
    keys.push(key);
    return "([^/]+)";
  });
  routes.push({ method, pattern: new RegExp(`^${source}$`), keys, handler });
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function readBody(req: Request): Promise<unknown> {
  if (req.method === "GET" || req.method === "DELETE") return null;
  try {
    return await req.clone().json();
  } catch {
    return null;
  }
}

async function userFor(req: Request, state: MockState): Promise<MockUser | null> {
  const header = req.headers.get("Authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const id = await userIdFromAccess(token);
  return id ? (state.users[id] ?? null) : null;
}

let registered: Promise<unknown> | null = null;

/** Handler modules register their routes on import. */
function registerHandlers() {
  registered ??= Promise.all([
    import("./handlers/auth"),
    import("./handlers/onboarding"),
    import("./handlers/account"),
    import("./handlers/settings"),
    import("./handlers/workspace"),
  ]);
  return registered;
}

/** Stands in for `fetch` when mock mode is on. */
export async function mockFetch(input: Request | string | URL, init?: RequestInit) {
  const req = input instanceof Request ? input : new Request(input, init);
  await registerHandlers();
  const state = loadState();
  await wait(state.flags.slow ? 2500 : 120);

  const url = new URL(req.url);
  const path = url.pathname;
  for (const r of routes) {
    if (r.method !== req.method) continue;
    const match = r.pattern.exec(path);
    if (!match) continue;
    const params: Record<string, string> = {};
    r.keys.forEach((key, i) => (params[key] = decodeURIComponent(match[i + 1])));
    const ctx: Ctx = {
      req,
      params,
      query: url.searchParams,
      body: await readBody(req),
      state,
      user: await userFor(req, state),
    };
    const response = await r.handler(ctx);
    saveState();
    return response;
  }
  return fail(404, "mock_not_implemented", `No mock handler for ${req.method} ${path}.`);
}
