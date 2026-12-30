import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The badge would cover the account section of the sidebar.
  devIndicators: false,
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
