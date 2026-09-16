Write-Host "Starting Orbitus Local Development Environment..." -ForegroundColor Cyan

# Define the paths
$GoEngineDir = Join-Path $PWD "go-engine"
$BackendDir = Join-Path $PWD "backend"
$FrontendDir = $PWD

Write-Host "?? Starting FastAPI Backend (Port 8000)..." -ForegroundColor Yellow
$BackendProcess = Start-Process -FilePath "python" -ArgumentList "-m uvicorn main:app --reload --host 127.0.0.1 --port 8000" -WorkingDirectory $BackendDir -PassThru -NoNewWindow

Write-Host "?? Starting Next.js Frontend (Port 3000)..." -ForegroundColor Yellow
$FrontendProcess = Start-Process -FilePath "npm" -ArgumentList "run dev" -WorkingDirectory $FrontendDir -PassThru -NoNewWindow

Write-Host "`n? Both servers are running!" -ForegroundColor Green
Write-Host "   Frontend: http://localhost:3000"
Write-Host "   Backend:  http://localhost:8000/docs"
Write-Host "Press CTRL+C to stop both servers." -ForegroundColor Gray

try {
    # Wait indefinitely until user terminates
    Wait-Process -Id $FrontendProcess.Id, $BackendProcess.Id
}
finally {
    Write-Host "`nStopping servers..." -ForegroundColor Red
    if (-not $BackendProcess.HasExited) { Stop-Process -Id $BackendProcess.Id -Force }
    if (-not $FrontendProcess.HasExited) { Stop-Process -Id $FrontendProcess.Id -Force }
    Write-Host "Servers stopped." -ForegroundColor Red
}

