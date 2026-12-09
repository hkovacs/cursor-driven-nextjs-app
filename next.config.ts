import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Compile-time checks for Link and router paths. Stable in the Next.js 15
  // config used with the React 19 runtime.
  typedRoutes: true,
};

export default nextConfig;
