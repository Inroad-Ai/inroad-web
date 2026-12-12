const { version } = require("./package.json");
const { resolveApiMode } = require("./scripts/api-mode");

const apiMode = resolveApiMode(process.env.NEXT_PUBLIC_API_MODE, process.env.VERCEL_ENV);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_INROAD_APP_VERSION: version,
    NEXT_PUBLIC_API_MODE: apiMode,
  },
};

module.exports = nextConfig;
