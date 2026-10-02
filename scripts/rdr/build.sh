#!/bin/bash
# Render Build Script
# This script is executed by Render during the build phase.

echo "🚀 Starting Orbitus Production Build on Render..."

# Exit on any error
set -e

# 1. Install dependencies (clean install)
echo "📦 Installing dependencies..."
npm ci

# 2. Build the Next.js application
echo "🏗️ Building Next.js application..."
npm run build

echo "✅ Build completed successfully!"
