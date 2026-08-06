import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages project site (user.github.io/repo): basePath is the repo name.
  // Override with NEXT_PUBLIC_BASE_PATH (e.g. "/" for a user/org site or custom domain).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "/image-converter",
};

export default nextConfig;
