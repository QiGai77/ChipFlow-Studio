import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // the old dashboard is now the Projects home
      { source: "/dashboard", destination: "/", permanent: false },
      // Studio is a single route; project comes from ?project=
      { source: "/studio/:projectId/:view", destination: "/studio", permanent: false },
      { source: "/studio/:projectId", destination: "/studio", permanent: false },
    ];
  },
};

export default nextConfig;
