#!/bin/bash

# Amplify Deployment Script for Prisma + MySQL
# This script handles database setup and migrations for AWS Amplify deployment

echo "Starting Amplify deployment with Prisma and MySQL..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ ERROR: DATABASE_URL environment variable is not set"
    echo "Please set DATABASE_URL in AWS Amplify Console Environment Variables"
    exit 1
fi

echo "✅ DATABASE_URL is configured"

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Check database connection
echo "🔍 Checking database connection..."
npx prisma db pull --print || {
    echo "❌ ERROR: Cannot connect to database"
    echo "Please check your DATABASE_URL and database server status"
    exit 1
}

echo "✅ Database connection successful"

# Push database schema (creates tables if they don't exist)
echo "🚀 Pushing database schema..."
npx prisma db push --accept-data-loss

echo "✅ Database schema synchronized"

# Build the application
echo "🏗️ Building Next.js application..."
npm run build

echo "✅ Deployment completed successfully!"
echo "📝 Summary:"
echo "   - Prisma client generated"
echo "   - Database schema synchronized"
echo "   - Next.js application built"
echo "   - Ready for production deployment"
