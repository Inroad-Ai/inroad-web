const MODES = ["live", "mock"];

function resolveApiMode(raw, vercelEnv) {
  const mode = raw && raw.trim() ? raw.trim() : "live";
  if (!MODES.includes(mode)) {
    throw new Error(`NEXT_PUBLIC_API_MODE must be "live" or "mock", got "${mode}".`);
  }
  if (mode === "mock" && vercelEnv === "production") {
    throw new Error("NEXT_PUBLIC_API_MODE=mock is not allowed in a Vercel production build.");
  }
  return mode;
}

module.exports = { resolveApiMode };
