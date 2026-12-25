import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/services", destination: "/", permanent: true },
      { source: "/pricing", destination: "/products", permanent: true },
      { source: "/team", destination: "/", permanent: true },
      { source: "/zh-hk/services", destination: "/zh-hk", permanent: true },
      { source: "/zh-hk/pricing", destination: "/zh-hk/products", permanent: true },
      { source: "/zh-hk/team", destination: "/zh-hk", permanent: true },
    ];
  },
};

export default nextConfig;
