import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["msedge-tts"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
