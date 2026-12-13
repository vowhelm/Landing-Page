import type { NextConfig } from "next";

/**
 * The website is fully static: `next build` writes plain files to out/, which Cloudflare serves as static assets
 * (see wrangler.jsonc). No server runtime (OpenNext) is needed.
 *
 * Security and no-index headers can't be set here with a static export. They live in public/_headers, which
 * Cloudflare reads.
 */
const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: { unoptimized: true },
};

export default nextConfig;
