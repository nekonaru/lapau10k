import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Product photos come from many hosts (Supabase Storage, external URLs),
  // so they are served as-is instead of going through the image optimizer.
  images: { unoptimized: true },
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
