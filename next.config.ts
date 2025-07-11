import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'stinsgprofile.s3.ap-southeast-1.amazonaws.com',
        pathname: '/**',
      },
    ],
  },
  env: {
    DATABASE_URL: process.env.DATABASE_URL ?? "mysql://admin:stinSG2025@stin-counseling-db.c1i42ysoi7go.ap-southeast-1.rds.amazonaws.com:3306/mydatabase",
  },
};

export default nextConfig;
