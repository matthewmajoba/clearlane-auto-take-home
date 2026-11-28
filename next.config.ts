import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is deliberately left off. With it on, Next keeps previous
  // pages mounted (hidden) inside React <Activity>, which would restore a stale
  // "comparison started" state when a visitor returns to the landing page and
  // would duplicate landmark ids such as #main in the DOM.
  reactStrictMode: true,
  poweredByHeader: false,
  // The campaign landing page is the front door: the bare domain opens it
  // (query string, so any ad params, carried along). The brand homepage
  // lives at /home.
  async redirects() {
    return [{ source: "/", destination: "/compare", permanent: false }];
  },
  images: {
    // AVIF first: noticeably smaller than WebP for photos, so the hero paints
    // sooner on slow connections. Browsers without AVIF get WebP.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
