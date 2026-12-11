import type { Profile } from "@/lib/api-client/client";

import { json, route, unauthorized } from "../transport";

route("GET", "/api/profile", ({ user }) => {
  if (!user) return unauthorized();
  return user.profile ? json(user.profile) : json({ detail: "No profile yet." }, 404);
});

route("PUT", "/api/profile", ({ body, user }) => {
  if (!user) return unauthorized();
  user.profile = {
    ...(user.profile ?? {
      id: `profile-${user.id}`,
      user_id: user.id,
    }),
    ...(body as object),
  } as Profile;
  return json(user.profile);
});

route("GET", "/api/career-arc", ({ user }) => (user ? json(null) : unauthorized()));

route("GET", "/api/settings", ({ user }) =>
  user
    ? json({
        follow_up_cadence: "standard",
        max_sequence_index: 3,
        opportunity_alerts_enabled: true,
      })
    : unauthorized(),
);

route("PUT", "/api/settings", ({ body, user }) =>
  user
    ? json({
        follow_up_cadence: "standard",
        max_sequence_index: 3,
        opportunity_alerts_enabled: true,
        ...(body as object),
      })
    : unauthorized(),
);

route("GET", "/api/settings/llm", ({ user }) => (user ? json([]) : unauthorized()));

route("GET", "/api/settings/learning", ({ user }) =>
  user
    ? json({ ratings: 0, rated_down: 0, showing_fewer: [], showing_more: [], updating: false })
    : unauthorized(),
);

route("GET", "/api/connections", ({ user }) => (user ? json([]) : unauthorized()));

route("GET", "/api/notifications", ({ user }) =>
  user ? json({ items: [], next_cursor: null, unread_count: 0 }) : unauthorized(),
);

route("GET", "/api/notifications/unread-count", ({ user }) =>
  user ? json({ unread_count: 0 }) : unauthorized(),
);

route("POST", "/api/notifications/seen", ({ user }) =>
  user ? json({ unread_count: 0 }) : unauthorized(),
);

route("POST", "/api/notifications/{notification_id}/actions", ({ user }) =>
  user ? new Response(null, { status: 204 }) : unauthorized(),
);

route("POST", "/api/resume/parse", ({ user }) =>
  user
    ? json({
        full_name: null,
        summary: "Eight years building data pipelines for logistics teams.",
        skills: ["Python", "SQL", "Kafka"],
        location: null,
      })
    : unauthorized(),
);
