@echo off
echo ========================================
echo NeoBank Mobile App
echo Developed by: Aditya Kumar
echo ========================================
echo.

cd mobile
echo Installing dependencies...
call flutter pub get

echo.
echo Starting Flutter app...
echo.
call flutter run

pause

