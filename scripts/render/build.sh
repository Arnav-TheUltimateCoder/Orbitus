#!/usr/bin/env bash
# Exit on error
set -o errexit

echo "Starting Orbitus Render Build..."

echo "1. Installing Python Backend Dependencies..."
pip install --upgrade pip
if [ -f "backend/requirements.txt" ]; then
    pip install -r backend/requirements.txt
else
    # Fallback to direct installs if requirements.txt is missing
    pip install fastapi uvicorn supabase pydantic reportlab fpdf2 python-dotenv
fi

echo "2. Installing Node.js Frontend Dependencies..."
npm install

echo "3. Building Next.js Frontend..."
npm run build

echo "Build Complete!"

