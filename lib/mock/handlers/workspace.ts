import { json, route, unauthorized } from "../transport";

/** Companies, people and the research stream get fixtures in Phase 5; until then these are empty. */

const page = { items: [], page: 1, page_size: 20, total: 0 };

route("GET", "/api/today", ({ user }) => (user ? json({ items: [], snoozed: 0 }) : unauthorized()));

route("GET", "/api/companies", ({ user }) => (user ? json(page) : unauthorized()));

route("GET", "/api/people", ({ user }) => (user ? json(page) : unauthorized()));

route("GET", "/api/companies/insights", ({ user }) =>
  user
    ? json({
        next_steps: [],
        companies_considered: 0,
        companies_with_fit: 0,
        fitting_roles: 0,
        contacts_ready: 0,
        contacts_with_email: 0,
        hiring: [],
        skills: [],
      })
    : unauthorized(),
);

route("GET", "/api/companies/recently-funded", ({ user }) =>
  user ? json({ items: [], available: false }) : unauthorized(),
);

route("GET", "/api/companies/overview", ({ user }) =>
  user
    ? json({
        total_companies: 0,
        by_stage: {},
        contacted_window_days: 7,
        contacted_within_window: 0,
        contacted_within_prior_window: 0,
        companies_by_week: [],
      })
    : unauthorized(),
);

route("GET", "/api/discover/queries", ({ user }) => (user ? json([]) : unauthorized()));

route("GET", "/api/discover/chips", ({ user }) =>
  user ? json({ chips: [], complete: false, missing_fields: [] }) : unauthorized(),
);
