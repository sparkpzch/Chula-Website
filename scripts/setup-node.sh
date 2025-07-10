#!/bin/bash

# Ensure Node.js 20 is available and active
echo "🔧 Setting up Node.js environment..."

# Install Node.js 20 if not available
if ! command -v node &> /dev/null || [[ "$(node --version)" != v20* ]]; then
    echo "📦 Installing Node.js 20..."
    
    # Try multiple methods to install Node.js 20
    if command -v nvm &> /dev/null; then
        echo "Using nvm to install Node.js 20..."
        nvm install 20
        nvm use 20
        nvm alias default 20
    elif command -v n &> /dev/null; then
        echo "Using n to install Node.js 20..."
        n 20
    else
        echo "⚠️  Warning: Could not find nvm or n. Installing using package manager..."
        # Use curl to install the latest LTS (which should be 20.x)
        curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
        yum install -y nodejs
    fi
else
    echo "✅ Node.js 20 is already available"
fi

# Verify Node.js version
echo "📋 Current Node.js version: $(node --version)"
echo "📋 Current npm version: $(npm --version)"

# Make sure we're using the correct version
if [[ "$(node --version)" != v20* ]]; then
    echo "❌ Error: Node.js 20 is not active. Current version: $(node --version)"
    exit 1
fi

echo "✅ Node.js 20 is active and ready!"
