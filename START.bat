@echo off
setlocal
title Foysal Ferdous - Spiral Portfolio
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js was not found on this computer.
  echo  Install the LTS version from https://nodejs.org , then double-click START.bat again.
  echo.
  start https://nodejs.org/en/download
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing dependencies. This only happens the first time and needs internet...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo  npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo.
echo Starting the portfolio. Your browser will open automatically.
echo Keep this window open while you browse. Press Ctrl+C to stop.
echo.
call npm run dev
pause
