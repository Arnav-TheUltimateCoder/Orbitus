Write-Host "Starting Orbitus Local Build..." -ForegroundColor Cyan

Write-Host "`n[1/3] Installing Python Backend Dependencies..." -ForegroundColor Yellow
if (Test-Path "backend/requirements.txt") {
    pip install -r backend/requirements.txt
} else {
    pip install fastapi uvicorn supabase pydantic reportlab fpdf2 python-dotenv
}

Write-Host "`n[2/3] Installing Node.js Frontend Dependencies..." -ForegroundColor Yellow
npm install

Write-Host "`n[3/3] Building Next.js Frontend (Checking Types & Linting)..." -ForegroundColor Yellow
npm run build

Write-Host "`n? Build Complete! You can now run start.ps1" -ForegroundColor Green


Write-Host "`n[4/4] Building Go Engine..." -ForegroundColor Yellow
if (Get-Command "go" -ErrorAction SilentlyContinue) {
    Set-Location -Path "go-engine"
    go mod tidy
    go fmt ./...
    go vet ./...
    go test ./...
    go build -o bin/telemetry-engine.exe main.go
    Set-Location -Path ".."
} else {
    Write-Host "??  Go compiler not found! Please install Go to build the telemetry engine." -ForegroundColor Red
}
