import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/vmap-prism-mock-india',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
