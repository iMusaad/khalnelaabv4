import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.khalnelab.com" }],
        destination: "https://khalnelab.com/:path*",
        permanent: true,
      },
      {
        source: "/asal",
        missing: [{ type: "query", key: "ref" }],
        destination: "/asal?ref=3ASL",
        permanent: false,
      },
      {
        source: "/%D8%B9%D8%B3%D9%84",
        destination: "/asal?ref=3ASL",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
