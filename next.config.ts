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
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
    ],
  },

  output: 'export',

  env: {
    DATABASE_URL: process.env.DATABASE_URL ?? "mysql://admin:stinSG2025@stin-counseling-db.c1i42ysoi7go.ap-southeast-1.rds.amazonaws.com:3306/mydatabase",
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    REGION: process.env.REGION,
    ACCESS_KEY_ID: process.env.ACCESS_KEY_ID,
    SECRET_ACCESS_KEY: process.env.SECRET_ACCESS_KEY,
    S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,
  },
};

export default nextConfig;
