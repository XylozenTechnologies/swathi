import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Disable interactive AI agent upgrade prompt during builds
    agentUpgrade: false,
  } as any,
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
