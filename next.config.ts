import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A 2 MiB inline thumbnail expands to 2.67 MiB in base64.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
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
