#!/usr/bin/env bash
# Exit on error
set -o errexit

echo "Starting Orbitus Cloud Environment (Render)..."

# If deploying as a single Render Web Service, we need to run both Backend and Frontend.
# NOTE: It is recommended to run these as two separate Render Services (one Python, one Node).
# If running in a single instance:

# Start FastAPI Backend in the background
echo "Starting FastAPI Backend on port 8000..."
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 &
cd ..

# Start Next.js Frontend in the foreground (binds to Render's assigned $PORT)
echo "Starting Next.js Frontend..."
npm start

