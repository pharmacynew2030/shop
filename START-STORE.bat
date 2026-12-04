@echo off
title Store - keep this window open
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Installing it now, please wait...
  winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
  echo.
  echo If the installation finished, CLOSE this window and double-click START-STORE.bat again.
  echo If it failed, install Node.js from https://nodejs.org ^(the LTS button^) and try again.
  pause
  exit /b
)
node launcher.js
echo.
pause
