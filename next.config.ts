import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Code drafts for five problems are sent with each autosave.
    serverActions: { bodySizeLimit: "1mb" },
  },
};

export default nextConfig;
