@echo off
echo ========================================
echo NeoBank Backend API
echo Developed by: Aditya Kumar
echo ========================================
echo.

cd backend

if not exist .env (
    echo Creating .env file from example...
    copy .env.example .env
    echo.
    echo Please edit .env file with your database credentials
    echo.
)

echo Installing dependencies...
call npm install

echo.
echo Starting backend server...
echo Backend will run on http://localhost:3000
echo.
call npm run dev

pause

