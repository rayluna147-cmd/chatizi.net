@echo off
cd /d "%~dp0"
echo ====================================================
echo   CHAtizi - Push to GitHub (rayluna147-cmd/chatizi.net)
echo ====================================================
git push -u origin main
echo.
if %errorlevel%==0 (
  echo [OK] Push succeeded!
) else (
  echo [FAILED] Please check GitHub login or repo permission.
)
pause
