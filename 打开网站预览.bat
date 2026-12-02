@echo off
cd /d "%~dp0"
echo ====================================================
echo   CHAtizi Local Preview Server (http://localhost:4321/)
echo ====================================================
start "" "http://localhost:4321/"
set ASTRO_TELEMETRY_DISABLED=1
npm run preview
pause
