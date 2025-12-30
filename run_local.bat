@echo off
echo ========================================
echo NeoBank - Local Development Setup
echo Developed by: Aditya Kumar
echo ========================================
echo.

echo Starting PostgreSQL and Redis with Docker...
cd infrastructure
docker-compose up -d postgres redis
echo Waiting for services to start...
timeout /t 10 /nobreak >nul

echo.
echo Setting up database...
docker exec -i neobank-postgres psql -U postgres -d neobank < database/schema.sql 2>nul
if errorlevel 1 (
    echo Note: Database might already be initialized
)

echo.
echo Starting Backend Server...
cd ..\backend
start "NeoBank Backend" cmd /k "npm run dev"

echo.
echo Backend is starting on http://localhost:3000
echo.
echo To run the mobile app:
echo   cd mobile
echo   flutter pub get
echo   flutter run
echo.
pause

