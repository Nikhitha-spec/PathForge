# PathForge - Start All Services
# This script starts both the backend and frontend in separate windows

Write-Host "================================" -ForegroundColor Green
Write-Host "   PathForge Full Stack Starter   " -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""

# 1. Start Backend
Write-Host "🚀 Starting Backend on http://localhost:8000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; & .\venv\Scripts\Activate.ps1; uvicorn main:app --reload --host 127.0.0.1 --port 8000"

# 2. Start Frontend
Write-Host "🚀 Starting Frontend on http://localhost:3000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host ""
Write-Host "✅ Both services are starting in new windows." -ForegroundColor Green
Write-Host "💡 Note: Ensure your local MongoDB is running!" -ForegroundColor Yellow
Write-Host ""
