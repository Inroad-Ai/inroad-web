const { version } = require("./package.json");

/** Mock mode answers every request from the browser. It must never ship. */
if (
  process.env.NEXT_PUBLIC_MOCK_MODE === "1" &&
  process.env.NODE_ENV === "production" &&
  process.env.ALLOW_MOCK_BUILD !== "1"
) {
  throw new Error("NEXT_PUBLIC_MOCK_MODE=1 is not allowed in a production build.");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_INROAD_APP_VERSION: version,
  },
};

module.exports = nextConfig;
