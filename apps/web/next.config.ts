import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  transpilePackages: ["@filing-desk/shared"],
  allowedDevOrigins: (
    process.env.FILING_DESK_DEV_ORIGINS ?? "localhost,127.0.0.1"
  ).split(","),
  ...([
    ".next-integration",
    ".next-preview",
    ".next-test",
    ".next-release",
  ].includes(process.env.DESK_DIST_DIR ?? "")
    ? { distDir: process.env.DESK_DIST_DIR }
    : {}),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(),microphone=(),geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self';object-src 'none';frame-ancestors 'none'",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
            : []),
        ],
      },
    ];
  },
};
export default config;
