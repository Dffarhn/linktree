import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        condition: { query: "?raw" },
        loaders: [path.join(process.cwd(), "scripts", "css-text-loader.cjs")],
        type: "ecmascript",
      },
    },
  },
  outputFileTracingIncludes: {
    "/lt-home": [
      "./node_modules/react/**/*",
      "./node_modules/react-dom/**/*",
      "./node_modules/scheduler/**/*",
    ],
  },
  async rewrites() {
    return {
      beforeFiles:
        process.env.NODE_ENV === "production"
          ? [{ source: "/", destination: "/lt-home" }]
          : [],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
