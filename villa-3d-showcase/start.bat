@echo off
chcp 65001 >nul
title Anime Villa 3D - 本地预览
setlocal
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo [错误] 找不到 dist\index.html
  echo 请确认你已把完整项目解压到当前文件夹，或先运行 npm run build
  pause
  exit /b 1
)
echo 正在打开 Anime Villa 3D 独立展示版...
echo 文件：%CD%\dist\index.html
start "" "dist\index.html"
echo 已打开浏览器。如果浏览器没有弹出，请手动双击 dist\index.html
pause
