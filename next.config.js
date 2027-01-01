const { version } = require("./package.json");

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // The same rule twice: frame-ancestors for current browsers, X-Frame-Options for old ones.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_INROAD_APP_VERSION: version,
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    const to = (source, destination) => ({ source, destination, permanent: false });
    return [
      to("/coach", "/overview"),
      to("/overview/welcome", "/overview"),
      to("/people", "/contacts"),
      to("/moving", "/explore"),
      to("/primer", "/explore"),
      to("/opportunities", "/companies"),
      to("/research/results", "/research"),
      to("/contacts/keep-in-touch", "/contacts"),
      to("/contacts/requests", "/contacts"),
      to("/auth/magic", "/login"),
      to("/check-email", "/signup"),
      to("/onboarding/connect", "/onboarding"),
      to("/companies/pipeline", "/applications"),
      to("/messages/review", "/messages"),
      to("/companies/:id/tailor", "/resume?company=:id"),
    ];
  },
};

module.exports = nextConfig;
