const API_URL = process.env.API_URL || "http://localhost:3001";

/** @type {import('next').NextConfig} */
const nextConfig = {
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
