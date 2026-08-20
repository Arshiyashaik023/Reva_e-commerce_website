import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "svtytbgcrfjezmlnsjda.supabase.co",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;

