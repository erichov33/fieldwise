import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep any existing config you have
  // Enable standalone output for slimmer Docker images
  output: "standalone",
  turbopack: { root: __dirname },
};

export default nextConfig;
