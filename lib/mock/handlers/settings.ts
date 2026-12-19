import type { MockAccount, MockNotification, MockUser } from "../store";
import { fail, json, route, unauthorized } from "../transport";

const DAY = 86_400_000;

function seedNotifications(): MockNotification[] {
  const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();
  return [
    {
      id: "7a1f0c52-0d1e-4c53-9a31-000000000001",
      domain: "northwind-freight.example",
      kind: "hiring_fit",
      signal_type: "job_posting",
      provider: "Company careers page",
      title: "Northwind Freight opened a Data Platform Engineer role",
      url: "https://northwind-freight.example/careers/data-platform-engineer",
      excerpt: "The posting asks for Python, SQL and streaming pipelines on a small platform team.",
      event_start: ago(1),
      reasons: ["Matches your Python and SQL skills", "Remote friendly"],
      created_at: ago(1),
      unread: true,
      opened_at: null,
      researched_at: null,
      dismissed: false,
    },
    {
      id: "7a1f0c52-0d1e-4c53-9a31-000000000002",
      domain: "lattice-labs.example",
      kind: "followed_company",
      signal_type: "funding",
      provider: "Company blog",
      title: "Lattice Labs announced a new funding round",
      url: "https://lattice-labs.example/blog/series-a",
      excerpt: "The announcement says the money goes to growing the engineering team.",
      event_start: ago(3),
      reasons: ["You follow this company"],
      created_at: ago(3),
      unread: true,
      opened_at: null,
      researched_at: null,
      dismissed: false,
    },
    {
      id: "7a1f0c52-0d1e-4c53-9a31-000000000003",
      domain: "harbor-health.example",
      kind: "hiring_fit",
      signal_type: "job_posting",
      provider: "Company careers page",
      title: "Harbor Health is hiring a Senior Backend Engineer",
      url: "https://harbor-health.example/jobs/senior-backend",
      excerpt: null,
      event_start: ago(6),
      reasons: ["Close to roles you looked at before"],
      created_at: ago(6),
      unread: false,
      opened_at: ago(5),
      researched_at: null,
      dismissed: false,
    },
  ];
}

function defaults(): MockAccount {
  return {
    connections: {},
    llm: {},
    settings: {
      follow_up_cadence: "standard",
      max_sequence_index: 2,
      opportunity_alerts_enabled: true,
      daily_review_enabled: true,
    },
    learningCleared: false,
    careerArc: null,
    notifications: seedNotifications(),
  };
}

function account(user: MockUser): MockAccount {
  user.account ??= defaults();
  return user.account;
}

const iso = () => new Date().toISOString();

// --- career arc ---

route("GET", "/api/career-arc", ({ user }) =>
  user ? json(account(user).careerArc) : unauthorized(),
);

route("PUT", "/api/career-arc", ({ body, user }) => {
  if (!user) return unauthorized();
  account(user).careerArc = (body ?? {}) as Record<string, unknown>;
  return json(account(user).careerArc);
});

const CAREER_RUN = "5c0e6a4e-3a0b-4d3e-8f6d-0000000000a1";

route("POST", "/api/career-arc/parse", ({ user }) =>
  user ? json({ run_id: CAREER_RUN }, 202) : unauthorized(),
);

route("GET", "/api/career-arc/parse/{run_id}", ({ params, user }) =>
  user
    ? json({
        id: params.run_id,
        status: "completed",
        created_at: iso(),
        started_at: iso(),
        finished_at: iso(),
        stage: null,
        done: 1,
        total: 1,
        result: {
          document: {
            schema_version: 1,
            story: "I build data systems that logistics teams can trust.",
            looking_for: "A platform team where data quality is part of the job.",
            themes: ["Reliability", "Plain tools"],
            skills: ["Python", "SQL", "Kafka"],
            roles: [
              {
                organization: "Meridian Logistics",
                role: "Senior Data Engineer",
                kind: "job",
                start_date: "2020",
                is_current: true,
                overview: "Owns the shipment events pipeline.",
                stack: ["Python", "Kafka"],
              },
            ],
          },
          warnings: [],
        },
      })
    : unauthorized(),
);

// --- settings ---

route("GET", "/api/settings", ({ user }) => (user ? json(account(user).settings) : unauthorized()));

route("PUT", "/api/settings", ({ body, user }) => {
  if (!user) return unauthorized();
  const a = account(user);
  a.settings = { ...a.settings, ...(body as object) };
  return json(a.settings);
});

route("GET", "/api/settings/llm", ({ user }) => {
  if (!user) return unauthorized();
  return json(
    Object.entries(account(user).llm).map(([purpose, v]) => ({
      purpose,
      provider: v.provider,
      model: v.model,
      created_at: v.at,
      updated_at: v.at,
    })),
  );
});

route("PUT", "/api/settings/llm/{purpose}", ({ params, body, user }) => {
  if (!user) return unauthorized();
  const input = (body ?? {}) as { provider?: string; model?: string | null };
  if (!input.provider) return fail(422, "validation_error", "Choose a provider.");
  const at = iso();
  account(user).llm[params.purpose] = {
    provider: input.provider,
    model: input.model || "default",
    at,
  };
  const v = account(user).llm[params.purpose];
  return json({
    purpose: params.purpose,
    provider: v.provider,
    model: v.model,
    created_at: at,
    updated_at: at,
  });
});

route("DELETE", "/api/settings/llm/{purpose}", ({ params, user }) => {
  if (!user) return unauthorized();
  delete account(user).llm[params.purpose];
  return new Response(null, { status: 204 });
});

route("GET", "/api/settings/learning", ({ user }) => {
  if (!user) return unauthorized();
  const cleared = account(user).learningCleared;
  return json(
    cleared
      ? { ratings: 0, rated_down: 0, showing_fewer: [], showing_more: [], updating: false }
      : {
          ratings: 6,
          rated_down: 2,
          showing_fewer: [{ kind: "size", label: "Very large companies", evidence: 2 }],
          showing_more: [{ kind: "stage", label: "Small teams that are growing", evidence: 3 }],
          updating: false,
        },
  );
});

route("DELETE", "/api/settings/learning", ({ user }) => {
  if (!user) return unauthorized();
  account(user).learningCleared = true;
  return new Response(null, { status: 204 });
});

// --- connections ---

function connectionOut(provider: string, c: MockAccount["connections"][string]) {
  return {
    provider,
    status: c.status,
    last_validated_at: c.at,
    created_at: c.created,
    updated_at: c.at,
  };
}

route("GET", "/api/connections", ({ user }) => {
  if (!user) return unauthorized();
  return json(Object.entries(account(user).connections).map(([p, c]) => connectionOut(p, c)));
});

route("PUT", "/api/connections/{provider}", ({ params, body, user }) => {
  if (!user) return unauthorized();
  const key = ((body ?? {}) as { api_key?: string }).api_key?.trim();
  if (!key) return fail(422, "validation_error", "Paste a key to save.");
  if (/^(bad|invalid)/i.test(key)) {
    return fail(422, "connection_invalid", "That key was not accepted by the provider.");
  }
  const at = iso();
  const connections = account(user).connections;
  connections[params.provider] = {
    status: "connected",
    at,
    created: connections[params.provider]?.created ?? at,
  };
  return json(connectionOut(params.provider, connections[params.provider]));
});

route("DELETE", "/api/connections/{provider}", ({ params, user }) => {
  if (!user) return unauthorized();
  delete account(user).connections[params.provider];
  return new Response(null, { status: 204 });
});

/** Stands in for the provider's consent screen: the connection is made now
 * and the browser lands back on Settings. */
route("POST", "/api/connections/{provider}/oauth/start", ({ params, user }) => {
  if (!user) return unauthorized();
  const at = iso();
  const connections = account(user).connections;
  connections[params.provider] = {
    status: "connected",
    at,
    created: connections[params.provider]?.created ?? at,
  };
  return json({
    authorize_url: `/settings?connected=${encodeURIComponent(params.provider)}#connections`,
  });
});

// --- notifications ---

function toOut(n: MockNotification) {
  const { dismissed: _dismissed, ...rest } = n;
  return rest;
}

const unreadCount = (user: MockUser) =>
  account(user).bellSeen
    ? 0
    : account(user).notifications.filter((n) => n.unread && !n.dismissed).length;

route("GET", "/api/notifications", ({ user }) => {
  if (!user) return unauthorized();
  const items = account(user)
    .notifications.filter((n) => !n.dismissed)
    .map(toOut);
  return json({ items, next_cursor: null, unread_count: unreadCount(user) });
});

route("GET", "/api/notifications/unread-count", ({ user }) =>
  user ? json({ unread_count: unreadCount(user) }) : unauthorized(),
);

route("POST", "/api/notifications/seen", ({ user }) => {
  if (!user) return unauthorized();
  const count = unreadCount(user);
  account(user).bellSeen = true;
  return json({ unread_count: 0, was: count });
});

route("POST", "/api/notifications/{notification_id}/actions", ({ params, body, user }) => {
  if (!user) return unauthorized();
  const n = account(user).notifications.find((x) => x.id === params.notification_id);
  const action = ((body ?? {}) as { action?: string }).action;
  if (n) {
    n.unread = false;
    if (action === "opened") n.opened_at = iso();
    if (action === "researched") n.researched_at = iso();
    if (action === "dismissed") n.dismissed = true;
  }
  return new Response(null, { status: 204 });
});
