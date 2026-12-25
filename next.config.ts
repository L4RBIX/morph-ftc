import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // A second folder lets a preview run beside another dev server: MORPH_DIST=.next-preview npm run dev -- -p 3300
  distDir: process.env.MORPH_DIST || ".next",
  turbopack: { root: import.meta.dirname },
  async headers() {
    // Model file names change when the model changes, so they can be cached for good.
    return [{ source: "/models/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};

export default nextConfig;
