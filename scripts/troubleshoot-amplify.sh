#!/bin/bash

# AWS Amplify Troubleshooting Script
# Run this script to diagnose common deployment issues

echo "🔍 AWS Amplify Troubleshooting Script"
echo "======================================"

# Check if DATABASE_URL is set
echo "1. Checking DATABASE_URL environment variable..."
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL is not set"
    echo "   → Set this in AWS Amplify Console > App Settings > Environment Variables"
    echo "   → Format: mysql://username:password@host:port/database"
else
    echo "✅ DATABASE_URL is configured"
    # Extract host from DATABASE_URL for connection test
    HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\).*/\1/p')
    echo "   → Database host: $HOST"
fi

# Check Node.js version
echo ""
echo "2. Checking Node.js version..."
NODE_VERSION=$(node --version 2>/dev/null || echo "Not installed")
echo "   → Node.js version: $NODE_VERSION"
if [[ $NODE_VERSION == v18* ]]; then
    echo "✅ Node.js version is compatible"
else
    echo "⚠️  Recommended Node.js version: v18.x"
fi

# Check package.json dependencies
echo ""
echo "3. Checking package.json dependencies..."
if [ -f "package.json" ]; then
    echo "✅ package.json found"
    
    # Check for Prisma
    if grep -q "@prisma/client" package.json; then
        echo "✅ @prisma/client found in dependencies"
    else
        echo "❌ @prisma/client not found in dependencies"
        echo "   → Run: npm install @prisma/client"
    fi
    
    # Check for Prisma CLI
    if grep -q "prisma" package.json; then
        echo "✅ prisma CLI found in dependencies"
    else
        echo "❌ prisma CLI not found in dependencies"
        echo "   → Run: npm install prisma --save-dev"
    fi
else
    echo "❌ package.json not found"
fi

# Check Prisma schema
echo ""
echo "4. Checking Prisma schema..."
if [ -f "prisma/schema.prisma" ]; then
    echo "✅ Prisma schema found"
    
    # Validate schema
    if command -v npx >/dev/null 2>&1; then
        echo "   → Validating schema..."
        npx prisma validate 2>/dev/null && echo "✅ Schema is valid" || echo "❌ Schema validation failed"
    fi
else
    echo "❌ Prisma schema not found at prisma/schema.prisma"
fi

# Check amplify.yml
echo ""
echo "5. Checking amplify.yml configuration..."
if [ -f "amplify.yml" ]; then
    echo "✅ amplify.yml found"
    
    # Check for required commands
    if grep -q "prisma generate" amplify.yml; then
        echo "✅ Prisma generate command found"
    else
        echo "❌ Prisma generate command not found"
    fi
    
    if grep -q "prisma db push" amplify.yml; then
        echo "✅ Prisma db push command found"
    else
        echo "❌ Prisma db push command not found"
    fi
else
    echo "❌ amplify.yml not found"
fi

# Test database connection (if DATABASE_URL is set)
echo ""
echo "6. Testing database connection..."
if [ -n "$DATABASE_URL" ] && command -v npx >/dev/null 2>&1; then
    echo "   → Testing connection..."
    npx prisma db pull --print >/dev/null 2>&1 && echo "✅ Database connection successful" || echo "❌ Database connection failed"
else
    echo "⚠️  Skipping database test (DATABASE_URL not set or npx not available)"
fi

echo ""
echo "📋 Summary:"
echo "----------"
echo "If you see any ❌ items above, fix them before deploying."
echo ""
echo "🔧 Common IAM Role Fix:"
echo "1. Go to AWS Amplify Console"
echo "2. Navigate to App Settings > General"
echo "3. Under Service Role, click 'Create new role'"
echo "4. This creates a role with proper permissions and trust relationship"
echo ""
echo "🌐 Database Security:"
echo "1. Ensure your MySQL database allows connections from AWS"
echo "2. Check security groups (port 3306)"
echo "3. Verify database credentials are correct"
echo ""
echo "📚 For more help, see AMPLIFY_DEPLOYMENT.md"
