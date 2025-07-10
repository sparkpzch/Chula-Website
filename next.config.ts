import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'prisma']
  },
  // For AWS Amplify deployment
  output: 'standalone',
  // Ensure images work with Amplify
  images: {
    domains: ['localhost'],
    unoptimized: true
  },
  // Handle trailing slashes
  trailingSlash: false,
  // Optimize for serverless
  swcMinify: true,
  // Environment variables
  env: {
    DATABASE_URL: process.env.DATABASE_URL,
  }
};

export default nextConfig;
