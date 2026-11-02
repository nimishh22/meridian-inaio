import type { NextConfig } from "next";
import path from "node:path";

/**
 * Meridian is a client-state application (IndexedDB guest mode, optional Supabase sync), so pages
 * prerender a static shell and hydrate learner state in the browser. Cache Components and partial
 * prefetching target server-data streaming and would reject the time-based client logic
 * (streaks, due dates) during prerender, so they are left off.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
