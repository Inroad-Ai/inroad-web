const { version } = require("./package.json");
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_INROAD_APP_VERSION: version,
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
