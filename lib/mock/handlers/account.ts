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
