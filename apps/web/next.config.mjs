const API_URL = process.env.API_URL || "http://localhost:8000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Clerk's default auth paths point at our own pages.
  async redirects() {
    return [
      { source: "/sign-in/:path*", destination: "/login", permanent: true },
      { source: "/sign-up/:path*", destination: "/register", permanent: true },
    ];
  },
  async rewrites() {
    return {
      fallback: [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }],
    };
  },
  experimental: {
    proxyClientMaxBodySize: "500mb",
    proxyTimeout: 120_000,
  },
};

export default nextConfig;
