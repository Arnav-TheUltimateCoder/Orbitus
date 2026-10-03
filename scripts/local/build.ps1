# Local Windows Build Script
Write-Host "[+] Starting Orbitus Local Build on Windows..." -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

Write-Host "[*] Installing dependencies..." -ForegroundColor Yellow
npm install

Write-Host "[*] Building Next.js application..." -ForegroundColor Yellow
npm run build

Write-Host "[SUCCESS] Build completed successfully!" -ForegroundColor Green
