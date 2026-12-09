const API_URL = process.env.API_URL || "http://localhost:8000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Baseline hardening. A full script CSP needs nonces for Clerk and Next; frame-ancestors alone stops clickjacking.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  // Clerk's default auth paths point at our own pages.
  async redirects() {
    return [
      { source: "/sign-in/:path*", destination: "/login", permanent: true },
      { source: "/sign-up/:path*", destination: "/register", permanent: true },
    ];
  },
  async rewrites() {
    return {
      // Site images and video live in the R2 bucket under media/, served through the API.
      afterFiles: [{ source: "/media/:path*", destination: `${API_URL}/api/uploads/media/:path*` }],
      fallback: [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }],
    };
  },
  experimental: {
    proxyClientMaxBodySize: "500mb",
    proxyTimeout: 120_000,
  },
};

export default nextConfig;
