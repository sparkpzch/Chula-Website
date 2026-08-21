import type { NextConfig } from "next";

const r2Hostname = process.env.NEXT_PUBLIC_R2_URL
  ? new URL(process.env.NEXT_PUBLIC_R2_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  // Amplify injects console environment variables into the build container but
  // NOT into the SSR runtime Lambda, so process.env is empty of user variables
  // at request time. Inlining them here bakes the values into the server bundle
  // at build time, which is the only reliable way to reach runtime on Amplify.
  env: {
    ...(process.env.DATABASE_URL
      ? { DATABASE_URL: process.env.DATABASE_URL }
      : {}),
    ...(process.env.R2_ENDPOINT ? { R2_ENDPOINT: process.env.R2_ENDPOINT } : {}),
    ...(process.env.R2_BUCKET ? { R2_BUCKET: process.env.R2_BUCKET } : {}),
    ...(process.env.R2_ACCESS_KEY_ID
      ? { R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID }
      : {}),
    ...(process.env.R2_SECRET_ACCESS_KEY
      ? { R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY }
      : {}),
  },
  images: {
    remotePatterns: r2Hostname
      ? [
          {
            protocol: "https",
            hostname: r2Hostname,
            pathname: "/**",
          },
        ]
      : [],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
