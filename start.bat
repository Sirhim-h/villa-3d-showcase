@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 22+ is required. https://nodejs.org
  pause
  exit /b 1
)
if not exist node_modules call npm install
echo Starting Anime Villa 3D on http://localhost:8080
call npm run dev
