@echo off
chcp 65001 >nul
echo ====================================================
echo   CHAtizi 查梯子 INDEX LAB 本地预览服务器
echo ====================================================
echo 正在启动本地 HTTP 预览服务 (http://localhost:4321/) ...
start "" "http://localhost:4321/"
npm run preview
pause
